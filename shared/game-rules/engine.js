// KIRAYAKALESH Game Engine - Server Authoritative
// All game logic runs on the server, clients only send actions
import { BOARD, BOARD_SPACES, GO_SALARY, JAIL_FINE, LUXURY_TAX, INCOME_TAX, INCOME_TAX_PERCENT, PLAYER_COLORS } from '../constants/board.js';
import { CHANCE_CARDS, COMMUNITY_CHEST_CARDS, getRandomMessage } from '../constants/cards.js';
export class GameEngine {
    state;
    constructor(settings, playerConfigs) {
        this.state = this.createInitialState(settings, playerConfigs);
    }
    createInitialState(settings, playerConfigs) {
        const players = playerConfigs.map((config, index) => ({
            id: config.id,
            username: config.username,
            avatar: config.avatar,
            color: PLAYER_COLORS[index % PLAYER_COLORS.length],
            money: settings.startingMoney,
            position: 0,
            inJail: false,
            jailTurns: 0,
            getOutOfJailCards: 0,
            properties: [],
            isBankrupt: false,
            isCurrentTurn: index === 0,
            connected: true,
            ready: false,
        }));
        const board = BOARD.map((space, index) => ({
            id: index,
            name: space.name,
            type: space.type,
            price: space.price ?? 0,
            rent: space.rent ?? [],
            group: space.group ?? '',
            color: space.color ?? '',
            houseCost: space.houseCost ?? 0,
            hotelCost: space.hotelCost ?? 0,
            mortgageValue: space.mortgageValue ?? 0,
            ownerId: null,
            houses: 0,
            hotel: false,
            mortgaged: false,
        }));
        const chanceDeck = this.shuffleDeck(CHANCE_CARDS.length);
        const communityChestDeck = this.shuffleDeck(COMMUNITY_CHEST_CARDS.length);
        return {
            id: crypto.randomUUID(),
            players,
            currentPlayerIndex: 0,
            dice: null,
            doublesCount: 0,
            board,
            chanceCards: CHANCE_CARDS,
            communityChestCards: COMMUNITY_CHEST_CARDS,
            chanceDeck,
            communityChestDeck,
            auction: null,
            trade: null,
            gameLog: [],
            status: 'playing',
            winner: null,
            settings,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
    }
    shuffleDeck(size) {
        const deck = Array.from({ length: size }, (_, i) => i);
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        return deck;
    }
    getState() {
        return this.state;
    }
    // ========== DICE & MOVEMENT ==========
    rollDice(playerId) {
        const player = this.state.players.find(p => p.id === playerId);
        if (!player)
            return { error: 'Player not found' };
        if (this.state.players[this.state.currentPlayerIndex].id !== playerId)
            return { error: 'Not your turn' };
        if (player.isBankrupt)
            return { error: 'Bankrupt players cannot roll' };
        if (this.state.auction)
            return { error: 'Auction in progress' };
        if (this.state.trade)
            return { error: 'Trade pending' };
        const die1 = Math.floor(Math.random() * 6) + 1;
        const die2 = Math.floor(Math.random() * 6) + 1;
        const dice = [die1, die2];
        const doubles = die1 === die2;
        this.state.dice = dice;
        this.addLog(playerId, getRandomMessage('dice'), 'dice');
        if (player.inJail) {
            if (doubles) {
                player.inJail = false;
                player.jailTurns = 0;
                this.addLog(playerId, `${player.username} rolled doubles and escaped jail!`, 'jail');
                return this.movePlayer(playerId, die1 + die2);
            }
            else {
                player.jailTurns++;
                this.addLog(playerId, `${player.username} failed to roll doubles (${player.jailTurns}/3)`, 'jail');
                if (player.jailTurns >= 3) {
                    this.payJailFine(playerId);
                }
                this.endTurn();
                return { dice, position: player.position, doubles, extraTurn: false, goToJail: false };
            }
        }
        if (doubles) {
            this.state.doublesCount++;
            if (this.state.doublesCount >= 3) {
                this.state.doublesCount = 0;
                this.sendToJail(playerId);
                return { dice, position: 10, doubles: true, extraTurn: false, goToJail: true };
            }
        }
        else {
            this.state.doublesCount = 0;
        }
        return this.movePlayer(playerId, die1 + die2);
    }
    movePlayer(playerId, steps) {
        const player = this.state.players.find(p => p.id === playerId);
        const oldPosition = player.position;
        let newPosition = (player.position + steps) % BOARD_SPACES;
        // Check if passed GO
        if (newPosition < oldPosition || (oldPosition + steps >= BOARD_SPACES)) {
            if (this.state.settings.houseRules.doubleSalaryOnGo) {
                player.money += GO_SALARY * 2;
                this.addLog(playerId, `${player.username} passed START and collected ₹${GO_SALARY * 2} (Double Salary)!`, 'money');
            }
            else {
                player.money += GO_SALARY;
                this.addLog(playerId, `${player.username} passed START and collected ₹${GO_SALARY}`, 'money');
            }
        }
        player.position = newPosition;
        const space = this.state.board[newPosition];
        this.addLog(playerId, `${player.username} moved from ${BOARD[oldPosition].name} to ${space.name}`, 'info');
        let extraTurn = false;
        let goToJail = false;
        // Handle space effects
        switch (space.type) {
            case 'property':
                if (space.ownerId === null) {
                    // Unowned - can buy or auction
                }
                else if (space.ownerId !== playerId && !space.mortgaged) {
                    this.collectRent(playerId, space);
                }
                break;
            case 'railway':
            case 'utility':
                if (space.ownerId !== null && space.ownerId !== playerId && !space.mortgaged) {
                    this.collectRent(playerId, space);
                }
                break;
            case 'tax':
                this.payTax(playerId, space);
                break;
            case 'chance':
                this.drawCard(playerId, 'chance');
                break;
            case 'community-chest':
                this.drawCard(playerId, 'community-chest');
                break;
            case 'corner':
                if (space.id === 30) { // Go to Jail
                    this.sendToJail(playerId);
                    goToJail = true;
                }
                else if (space.id === 20) { // Free Parking
                    if (this.state.settings.houseRules.freeParkingJackpot) {
                        // Jackpot logic would go here
                    }
                }
                break;
        }
        const doubles = this.state.dice[0] === this.state.dice[1];
        if (doubles && !player.inJail && !goToJail) {
            extraTurn = true;
        }
        else {
            this.state.doublesCount = 0;
        }
        this.state.updatedAt = new Date();
        return { dice: this.state.dice, position: newPosition, doubles: this.state.dice[0] === this.state.dice[1], extraTurn, goToJail };
    }
    // ========== PROPERTY PURCHASE ==========
    buyProperty(playerId) {
        const player = this.state.players.find(p => p.id === playerId);
        if (!player)
            return { error: 'Player not found' };
        if (this.state.players[this.state.currentPlayerIndex].id !== playerId)
            return { error: 'Not your turn' };
        const space = this.state.board[player.position];
        if (space.type !== 'property' && space.type !== 'railway' && space.type !== 'utility') {
            return { error: 'Cannot buy this space' };
        }
        if (space.ownerId !== null)
            return { error: 'Property already owned' };
        if (player.money < space.price)
            return { error: 'Insufficient funds' };
        player.money -= space.price;
        space.ownerId = playerId;
        player.properties.push(space);
        this.addLog(playerId, `${player.username} bought ${space.name} for ₹${space.price}! ${getRandomMessage('purchase')}`, 'property');
        this.state.updatedAt = new Date();
        return { success: true };
    }
    // ========== RENT COLLECTION ==========
    collectRent(playerId, space) {
        const player = this.state.players.find(p => p.id === playerId);
        const owner = this.state.players.find(p => p.id === space.ownerId);
        let rent = 0;
        if (space.type === 'utility') {
            const dice = this.state.dice;
            const multiplier = this.countPlayerUtilities(owner.id) === 2 ? 10 : 4;
            rent = (dice[0] + dice[1]) * multiplier;
        }
        else if (space.type === 'railway') {
            const ownedRailways = this.countPlayerRailways(owner.id);
            rent = space.rent[ownedRailways - 1] || 0;
        }
        else {
            // Regular property
            if (space.hotel) {
                rent = space.rent[5];
            }
            else {
                rent = space.rent[space.houses];
            }
            // Color group bonus (double rent if owns all in group and no houses)
            if (space.houses === 0 && !space.hotel && this.ownsFullColorGroup(owner.id, space.group)) {
                rent *= 2;
            }
        }
        if (rent > 0) {
            const actualPayment = Math.min(rent, player.money);
            player.money -= actualPayment;
            owner.money += actualPayment;
            this.addLog(playerId, `${player.username} paid ₹${actualPayment} rent to ${owner.username} for ${space.name}`, 'money');
            this.checkBankruptcy(playerId);
        }
    }
    countPlayerUtilities(playerId) {
        return this.state.board.filter(p => p.ownerId === playerId && p.type === 'utility').length;
    }
    countPlayerRailways(playerId) {
        return this.state.board.filter(p => p.ownerId === playerId && p.type === 'railway').length;
    }
    ownsFullColorGroup(playerId, group) {
        const groupProps = this.state.board.filter(p => p.group === group && p.type === 'property');
        return groupProps.every(p => p.ownerId === playerId);
    }
    // ========== TAX ==========
    payTax(playerId, space) {
        const player = this.state.players.find(p => p.id === playerId);
        let tax = 0;
        if (space.id === 4) { // Income Tax
            const totalWorth = this.calculatePlayerWorth(playerId);
            tax = Math.min(INCOME_TAX, Math.floor(totalWorth * INCOME_TAX_PERCENT));
        }
        else if (space.id === 38) { // Luxury Tax
            tax = LUXURY_TAX;
        }
        player.money -= tax;
        this.addLog(playerId, `${player.username} paid ₹${tax} ${space.name}`, 'money');
        this.checkBankruptcy(playerId);
    }
    // ========== CARDS ==========
    drawCard(playerId, type) {
        const player = this.state.players.find(p => p.id === playerId);
        if (!player)
            return { error: 'Player not found' };
        let card;
        let deck;
        let cards;
        if (type === 'chance') {
            if (this.state.chanceDeck.length === 0) {
                this.state.chanceDeck = this.shuffleDeck(CHANCE_CARDS.length);
            }
            const cardIndex = this.state.chanceDeck.pop();
            card = CHANCE_CARDS[cardIndex];
            cards = CHANCE_CARDS;
            deck = this.state.chanceDeck;
        }
        else {
            if (this.state.communityChestDeck.length === 0) {
                this.state.communityChestDeck = this.shuffleDeck(COMMUNITY_CHEST_CARDS.length);
            }
            const cardIndex = this.state.communityChestDeck.pop();
            card = COMMUNITY_CHEST_CARDS[cardIndex];
            cards = COMMUNITY_CHEST_CARDS;
            deck = this.state.communityChestDeck;
        }
        this.executeCardEffect(playerId, card.effect);
        this.addLog(playerId, `${player.username} drew ${type}: "${card.text}"`, 'card');
        this.state.updatedAt = new Date();
        return card;
    }
    executeCardEffect(playerId, effect) {
        const player = this.state.players.find(p => p.id === playerId);
        switch (effect.type) {
            case 'money':
                player.money += effect.value;
                if (effect.value > 0) {
                    this.addLog(playerId, `${player.username} received ₹${effect.value}`, 'money');
                }
                else {
                    this.addLog(playerId, `${player.username} paid ₹${Math.abs(effect.value)}`, 'money');
                    this.checkBankruptcy(playerId);
                }
                break;
            case 'move':
                if (effect.targetPosition !== undefined) {
                    const oldPos = player.position;
                    player.position = effect.targetPosition;
                    if (effect.targetPosition <= oldPos && effect.value) {
                        player.money += effect.value;
                        this.addLog(playerId, `${player.username} passed START and collected ₹${effect.value}`, 'money');
                    }
                    const space = this.state.board[effect.targetPosition];
                    this.addLog(playerId, `${player.username} moved to ${space.name}`, 'info');
                    // Handle landing on new space
                    if (space.type === 'property' || space.type === 'railway' || space.type === 'utility') {
                        if (space.ownerId !== null && space.ownerId !== playerId && !space.mortgaged) {
                            this.collectRent(playerId, space);
                        }
                    }
                    else if (space.type === 'tax') {
                        this.payTax(playerId, space);
                    }
                    else if (space.id === 30) {
                        this.sendToJail(playerId);
                    }
                }
                else if (effect.relative && effect.value !== undefined) {
                    const steps = effect.value;
                    this.movePlayer(playerId, steps);
                }
                break;
            case 'jail':
                this.sendToJail(playerId);
                break;
            case 'getOutOfJail':
                player.getOutOfJailCards++;
                this.addLog(playerId, `${player.username} got a Get Out of Jail Free card!`, 'card');
                break;
            case 'payEach':
                const amount = effect.value;
                let totalPaid = 0;
                this.state.players.forEach(p => {
                    if (p.id !== playerId && !p.isBankrupt) {
                        const paid = Math.min(amount, p.money);
                        p.money -= paid;
                        totalPaid += paid;
                        this.checkBankruptcy(p.id);
                    }
                });
                player.money += totalPaid;
                this.addLog(playerId, `${player.username} collected ₹${totalPaid} from all players`, 'money');
                break;
            case 'receiveEach':
                const receiveAmount = effect.value;
                let totalReceived = 0;
                this.state.players.forEach(p => {
                    if (p.id !== playerId && !p.isBankrupt) {
                        const paid = Math.min(receiveAmount, player.money);
                        player.money -= paid;
                        p.money += paid;
                        totalReceived += paid;
                    }
                });
                this.addLog(playerId, `${player.username} paid ₹${totalReceived} to all players`, 'money');
                this.checkBankruptcy(playerId);
                break;
            case 'repairs':
                const houseCost = effect.value;
                const hotelCost = houseCost * 4;
                let repairCost = 0;
                player.properties.forEach(prop => {
                    if (prop.hotel) {
                        repairCost += hotelCost;
                    }
                    else {
                        repairCost += prop.houses * houseCost;
                    }
                });
                player.money -= repairCost;
                this.addLog(playerId, `${player.username} paid ₹${repairCost} for repairs`, 'money');
                this.checkBankruptcy(playerId);
                break;
        }
    }
    // ========== JAIL ==========
    sendToJail(playerId) {
        const player = this.state.players.find(p => p.id === playerId);
        player.inJail = true;
        player.position = 10;
        player.jailTurns = 0;
        this.addLog(playerId, `${player.username} went to JAIL! ${getRandomMessage('jail')}`, 'jail');
    }
    jailAction(playerId, action) {
        const player = this.state.players.find(p => p.id === playerId);
        if (!player)
            return { error: 'Player not found' };
        if (!player.inJail)
            return { error: 'Not in jail' };
        if (this.state.players[this.state.currentPlayerIndex].id !== playerId)
            return { error: 'Not your turn' };
        switch (action) {
            case 'pay':
                if (player.money < JAIL_FINE)
                    return { error: 'Insufficient funds' };
                player.money -= JAIL_FINE;
                player.inJail = false;
                player.jailTurns = 0;
                this.addLog(playerId, `${player.username} paid ₹${JAIL_FINE} to get out of jail`, 'money');
                break;
            case 'roll':
                // Handled in rollDice
                return { success: true };
            case 'card':
                if (player.getOutOfJailCards <= 0)
                    return { error: 'No Get Out of Jail Free cards' };
                player.getOutOfJailCards--;
                player.inJail = false;
                player.jailTurns = 0;
                this.addLog(playerId, `${player.username} used a Get Out of Jail Free card!`, 'jail');
                break;
        }
        this.state.updatedAt = new Date();
        return { success: true };
    }
    payJailFine(playerId) {
        const player = this.state.players.find(p => p.id === playerId);
        if (player.money >= JAIL_FINE) {
            player.money -= JAIL_FINE;
            player.inJail = false;
            player.jailTurns = 0;
            this.addLog(playerId, `${player.username} paid ₹${JAIL_FINE} after 3 failed rolls`, 'money');
        }
        else {
            this.handleBankruptcy(playerId);
        }
    }
    // ========== BUILDING ==========
    buildHouse(playerId, propertyId) {
        const player = this.state.players.find(p => p.id === playerId);
        if (!player)
            return { error: 'Player not found' };
        if (this.state.players[this.state.currentPlayerIndex].id !== playerId)
            return { error: 'Not your turn' };
        const prop = this.state.board[propertyId];
        if (prop.ownerId !== playerId)
            return { error: 'Not your property' };
        if (prop.type !== 'property')
            return { error: 'Cannot build on this space' };
        if (prop.mortgaged)
            return { error: 'Property is mortgaged' };
        if (prop.hotel)
            return { error: 'Already has hotel' };
        if (prop.houses >= 4 && !this.state.settings.houseRules.unlimitedHouses)
            return { error: 'Max houses reached' };
        // Check even building rule
        const groupProps = this.state.board.filter(p => p.group === prop.group && p.type === 'property' && p.ownerId === playerId);
        const minHouses = Math.min(...groupProps.map(p => p.houses));
        if (prop.houses > minHouses)
            return { error: 'Must build evenly across color group' };
        if (player.money < prop.houseCost)
            return { error: 'Insufficient funds' };
        player.money -= prop.houseCost;
        prop.houses++;
        this.addLog(playerId, `${player.username} built a house on ${prop.name} for ₹${prop.houseCost}`, 'property');
        this.state.updatedAt = new Date();
        return { success: true };
    }
    sellHouse(playerId, propertyId) {
        const player = this.state.players.find(p => p.id === playerId);
        if (!player)
            return { error: 'Player not found' };
        const prop = this.state.board[propertyId];
        if (prop.ownerId !== playerId)
            return { error: 'Not your property' };
        if (prop.houses === 0 && !prop.hotel)
            return { error: 'No houses to sell' };
        // Check even selling rule
        const groupProps = this.state.board.filter(p => p.group === prop.group && p.type === 'property' && p.ownerId === playerId);
        const maxHouses = Math.max(...groupProps.map(p => p.houses + (p.hotel ? 1 : 0)));
        if (prop.houses + (prop.hotel ? 1 : 0) < maxHouses)
            return { error: 'Must sell evenly across color group' };
        const refund = prop.hotel ? prop.hotelCost / 2 : prop.houseCost / 2;
        player.money += refund;
        if (prop.hotel) {
            prop.hotel = false;
            prop.houses = 4;
        }
        else {
            prop.houses--;
        }
        this.addLog(playerId, `${player.username} sold a house on ${prop.name} for ₹${refund}`, 'property');
        this.state.updatedAt = new Date();
        return { success: true };
    }
    // ========== MORTGAGE ==========
    mortgageProperty(playerId, propertyId) {
        const player = this.state.players.find(p => p.id === playerId);
        if (!player)
            return { error: 'Player not found' };
        const prop = this.state.board[propertyId];
        if (prop.ownerId !== playerId)
            return { error: 'Not your property' };
        if (prop.mortgaged)
            return { error: 'Already mortgaged' };
        if (prop.houses > 0 || prop.hotel)
            return { error: 'Sell buildings first' };
        prop.mortgaged = true;
        player.money += prop.mortgageValue;
        this.addLog(playerId, `${player.username} mortgaged ${prop.name} for ₹${prop.mortgageValue}`, 'property');
        this.state.updatedAt = new Date();
        return { success: true };
    }
    unmortgageProperty(playerId, propertyId) {
        const player = this.state.players.find(p => p.id === playerId);
        if (!player)
            return { error: 'Player not found' };
        const prop = this.state.board[propertyId];
        if (prop.ownerId !== playerId)
            return { error: 'Not your property' };
        if (!prop.mortgaged)
            return { error: 'Not mortgaged' };
        const cost = Math.ceil(prop.mortgageValue * 1.1);
        if (player.money < cost)
            return { error: 'Insufficient funds' };
        player.money -= cost;
        prop.mortgaged = false;
        this.addLog(playerId, `${player.username} unmortgaged ${prop.name} for ₹${cost}`, 'property');
        this.state.updatedAt = new Date();
        return { success: true };
    }
    // ========== AUCTION ==========
    startAuction(propertyId) {
        const prop = this.state.board[propertyId];
        const eligibleBidders = this.state.players
            .filter(p => !p.isBankrupt && p.id !== this.state.players[this.state.currentPlayerIndex].id)
            .map(p => p.id);
        this.state.auction = {
            propertyId,
            currentBid: 0,
            currentBidderId: null,
            bidders: eligibleBidders,
            timer: 30,
            status: 'active',
        };
        this.addLog(null, `Auction started for ${prop.name}! Starting bid: ₹${prop.price}`, 'auction');
        this.state.updatedAt = new Date();
        return this.state.auction;
    }
    auctionBid(playerId, amount) {
        if (!this.state.auction || this.state.auction.status !== 'active')
            return { error: 'No active auction' };
        if (!this.state.auction.bidders.includes(playerId))
            return { error: 'Not eligible to bid' };
        if (amount <= this.state.auction.currentBid)
            return { error: 'Bid must be higher' };
        const player = this.state.players.find(p => p.id === playerId);
        if (player.money < amount)
            return { error: 'Insufficient funds' };
        this.state.auction.currentBid = amount;
        this.state.auction.currentBidderId = playerId;
        this.state.auction.timer = 30; // Reset timer
        this.addLog(playerId, `${player.username} bid ₹${amount}`, 'auction');
        return { success: true };
    }
    auctionPass(playerId) {
        if (!this.state.auction || this.state.auction.status !== 'active')
            return;
        const player = this.state.players.find(p => p.id === playerId);
        this.state.auction.bidders = this.state.auction.bidders.filter(id => id !== playerId);
        this.addLog(playerId, `${player.username} passed on the auction`, 'auction');
        if (this.state.auction.bidders.length === 0 || this.state.auction.timer <= 0) {
            this.endAuction();
        }
    }
    endAuction() {
        if (!this.state.auction)
            return;
        if (this.state.auction.currentBidderId && this.state.auction.currentBid > 0) {
            const winner = this.state.players.find(p => p.id === this.state.auction.currentBidderId);
            const prop = this.state.board[this.state.auction.propertyId];
            winner.money -= this.state.auction.currentBid;
            prop.ownerId = winner.id;
            winner.properties.push(prop);
            this.addLog(winner.id, `${winner.username} won ${prop.name} for ₹${this.state.auction.currentBid}!`, 'auction');
        }
        else {
            this.addLog(null, `Auction ended with no bids for ${this.state.board[this.state.auction.propertyId].name}`, 'auction');
        }
        this.state.auction.status = 'ended';
        this.state.auction = null;
        this.state.updatedAt = new Date();
    }
    // ========== TRADING ==========
    proposeTrade(trade) {
        const fromPlayer = this.state.players.find(p => p.id === trade.fromPlayerId);
        const toPlayer = this.state.players.find(p => p.id === trade.toPlayerId);
        if (!fromPlayer || !toPlayer)
            return { error: 'Invalid players' };
        if (fromPlayer.isBankrupt || toPlayer.isBankrupt)
            return { error: 'Bankrupt players cannot trade' };
        // Validate properties
        const offeredProps = trade.offeredProperties.map(id => this.state.board[id]);
        const requestedProps = trade.requestedProperties.map(id => this.state.board[id]);
        if (offeredProps.some(p => p.ownerId !== trade.fromPlayerId))
            return { error: 'Invalid offered properties' };
        if (requestedProps.some(p => p.ownerId !== trade.toPlayerId))
            return { error: 'Invalid requested properties' };
        if (fromPlayer.money < trade.offeredMoney)
            return { error: 'Insufficient funds' };
        if (toPlayer.money < trade.requestedMoney)
            return { error: 'Target has insufficient funds' };
        this.state.trade = {
            ...trade,
            id: crypto.randomUUID(),
            status: 'pending',
        };
        this.addLog(trade.fromPlayerId, `${fromPlayer.username} proposed a trade to ${toPlayer.username}`, 'trade');
        this.state.updatedAt = new Date();
        return { success: true };
    }
    respondToTrade(tradeId, playerId, accept) {
        if (!this.state.trade || this.state.trade.id !== tradeId)
            return { error: 'No pending trade' };
        if (this.state.trade.toPlayerId !== playerId)
            return { error: 'Not your trade' };
        if (accept) {
            this.executeTrade(this.state.trade);
            this.addLog(playerId, `${this.state.players.find(p => p.id === playerId).username} accepted the trade`, 'trade');
        }
        else {
            this.addLog(playerId, `${this.state.players.find(p => p.id === playerId).username} declined the trade`, 'trade');
            this.state.trade = null;
        }
        this.state.updatedAt = new Date();
        return { success: true };
    }
    executeTrade(trade) {
        const fromPlayer = this.state.players.find(p => p.id === trade.fromPlayerId);
        const toPlayer = this.state.players.find(p => p.id === trade.toPlayerId);
        // Transfer money
        fromPlayer.money -= trade.offeredMoney;
        fromPlayer.money += trade.requestedMoney;
        toPlayer.money -= trade.requestedMoney;
        toPlayer.money += trade.offeredMoney;
        // Transfer properties
        trade.offeredProperties.forEach(propId => {
            const prop = this.state.board[propId];
            prop.ownerId = trade.toPlayerId;
            fromPlayer.properties = fromPlayer.properties.filter(p => p.id !== propId);
            toPlayer.properties.push(prop);
        });
        trade.requestedProperties.forEach(propId => {
            const prop = this.state.board[propId];
            prop.ownerId = trade.fromPlayerId;
            toPlayer.properties = toPlayer.properties.filter(p => p.id !== propId);
            fromPlayer.properties.push(prop);
        });
        this.state.trade = null;
    }
    // ========== BANKRUPTCY ==========
    checkBankruptcy(playerId) {
        const player = this.state.players.find(p => p.id === playerId);
        if (player.money < 0) {
            this.handleBankruptcy(playerId);
        }
    }
    handleBankruptcy(playerId) {
        const player = this.state.players.find(p => p.id === playerId);
        player.isBankrupt = true;
        // Transfer all properties to creditor (bank or player)
        // For simplicity, return to bank
        player.properties.forEach(prop => {
            prop.ownerId = null;
            prop.houses = 0;
            prop.hotel = false;
            prop.mortgaged = false;
        });
        player.properties = [];
        this.addLog(playerId, `${player.username} went BANKRUPT! ${getRandomMessage('bankrupt')}`, 'money');
        // Check for winner
        const activePlayers = this.state.players.filter(p => !p.isBankrupt);
        if (activePlayers.length === 1) {
            this.state.status = 'finished';
            this.state.winner = activePlayers[0].id;
            this.addLog(activePlayers[0].id, `${activePlayers[0].username} WINS! ${getRandomMessage('win')}`, 'info');
        }
    }
    // ========== TURN MANAGEMENT ==========
    endTurn() {
        this.state.currentPlayerIndex = (this.state.currentPlayerIndex + 1) % this.state.players.length;
        // Skip bankrupt players
        let attempts = 0;
        while (this.state.players[this.state.currentPlayerIndex].isBankrupt && attempts < this.state.players.length) {
            this.state.currentPlayerIndex = (this.state.currentPlayerIndex + 1) % this.state.players.length;
            attempts++;
        }
        // Update turn flags
        this.state.players.forEach((p, i) => {
            p.isCurrentTurn = i === this.state.currentPlayerIndex;
        });
        this.state.doublesCount = 0;
        this.state.updatedAt = new Date();
    }
    // ========== UTILITIES ==========
    calculatePlayerWorth(playerId) {
        const player = this.state.players.find(p => p.id === playerId);
        let worth = player.money;
        player.properties.forEach(prop => {
            worth += prop.price;
            worth += prop.houses * prop.houseCost;
            if (prop.hotel)
                worth += prop.hotelCost;
            if (prop.mortgaged)
                worth -= prop.mortgageValue;
        });
        return worth;
    }
    addLog(playerId, message, type) {
        this.state.gameLog.unshift({
            id: crypto.randomUUID(),
            timestamp: new Date(),
            playerId,
            message,
            type,
        });
        if (this.state.gameLog.length > 100)
            this.state.gameLog.pop();
    }
    // ========== PUBLIC METHODS FOR SOCKET ==========
    getPlayerState(playerId) {
        return this.state.players.find(p => p.id === playerId) || null;
    }
    getPublicState() {
        const { chanceDeck, communityChestDeck, ...publicState } = this.state;
        return publicState;
    }
}
export function createGameEngine(settings, playerConfigs) {
    return new GameEngine(settings, playerConfigs);
}
//# sourceMappingURL=engine.js.map