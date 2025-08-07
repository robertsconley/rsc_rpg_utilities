// Classic Traveller RPG character generator
// Paul Gorman 2015
// https://devilghost.com/software/travellercharacter/
// https://github.com/pgorman/travellercharactergenerator
//
// Additional Contributors
// Frank Filz
//
// URL Parameters ?param=value&param=value
//
// history=
//     verbose - show all the rolls
//     none    - don't show the history at all
//     any other value results in a simplified history
//
// service=
//     specify a preferred service instead of random
//
// minscore=
//     specify the minimum score for the preferred service (applies to the
//     random service if a preferred service is not specified). A minscore
//     of 9999 overrides the enlistment roll. A minscore of 8888 overrides
//     the draft with the preferred service (the character is still treated
//     as having been drafted, but the preferred service is chosen). These
//     special values allow generating characters that are a specific
//     service.
//
// muster=
//     ship - don't roll for cash until a ship is acquired if possible
//     TAS - don't roll for cash until Travellers' is acquired if possible
//     special - combination of above
//     split - alternate cash and material benefits rolls (until mmaximum
//             number of cash rolls have been taken).
//
// maxcash=
//     The maximum number of cash rolls to make, if not combined with
//     muster, any cash rolls will be taken first.
//
//
// hunt=
//     ship - keep rolling characters until a ship is acquired
//     TAS - keep rolling characters until Travellers' is acquired
//     special - keep rolling until ship or TAS is acquired
//     skill - keep rolling until skill is acquired
//
// level=
//     when used with hunt=skill, specifies the level of skill sought
//
//
// vehicles=
//     dole out vehicle skills as one of 1977, 1981, TTB, or ST
//     default is as TTB

var curChar = {};
//---------------- "s" object holds service definitions ----------------//
var s = {};
s.services = ['navy', 'marines', 'army', 'scouts', 'merchants', 'pirates', 'other', 'belters', 'sailors', 'diplomats', 'doctors', 'flyers', 'barbarians', 'bureaucrats', 'rogues', 'scientists', 'hunters'];
s.draftservices = ['navy', 'marines', 'army', 'scouts', 'sailors', 'flyers'];
s.draft = function () {
    return arnd(this.draftservices);
};
//---------------- Define "Navy" service ----------------//
s.navy = {
    serviceName: 'Navy', // like "in the Navy"
    memberName: 'Navy', // like "Navy Admiral Nelson"
    adjName: "Naval", // like "the Naval service"
    enlistmentThrow: 8,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 8) { dm += 1; }
        if (attributes.education >= 9) { dm += 2; }
        return dm;
    },
    survivalThrow: 5,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 7) { dm += 2; }
        return dm;
    },
    commissionThrow: 10,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.social >= 9) { dm += 1; }
        return dm;
    },
    promotionThrow: 8,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 8) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { return []; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 7) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 6,
    ranks: {
        0: 'Starman',
        1: 'Ensign',
        2: 'Lieutenant',
        3: 'Lt Cmdr',
        4: 'Commander',
        5: 'Captain',
        6: 'Admiral'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 8) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 8);
        if ((sv + dm) >= 8) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.social >= 9) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 10);
        if ((sv + dm) >= 10) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
        if (this.rank == 5 || 6) {
            this.improveAttribute('social', 1);
        }
    },
    musterCash: {
        1: 1000,
        2: 5000,
        3: 5000,
        4: 10000,
        5: 20000,
        6: 50000,
        7: 50000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('intelligence', 1);
                break;
            case 3:
                this.improveAttribute('education', 1);
                break;
            case 4:
            	this.doBladeBenefit.call(this);
                break;
            case 5:
                if (this.benefits.indexOf("Travellers' Aide Society") > -1) {
                    break;
                }
                this.addBenefit.call(this, "Travellers' Aid Society");
                this.TAS = true;
                break;
            case 6:
                this.addBenefit.call(this, 'High Passage');
                break;
            default:
                this.improveAttribute('social', 2);
        }
    },
    canMuster: function (strategy) {
        return strategy == 'TAS' || strategy == 'special';
    },
    acquireSkill: function () {
        // Skills acquired during a term of service.
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.improveAttribute('intelligence', 1); break;
                    case 5: this.improveAttribute('education', 1); break;
                    default: this.improveAttribute('social', 1);
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill("Ship's Boat"); break;
                    case 2: this.addSkill('Vacc Suit'); break;
                    case 3: this.addSkill('Fwd Obsvr'); break;
                    case 4: this.addSkill('Gunnery'); break;
                    case 5: this.addSkill(cascadeBlade.call(this)); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Vacc Suit'); break;
                    case 2: this.addSkill('Mechanical'); break;
                    case 3: this.addSkill('Electronics'); break;
                    case 4: this.addSkill('Engineering'); break;
                    case 5: this.addSkill('Gunnery'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Navigation'); break;
                    case 3: this.addSkill('Engineering'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Pilot'); break;
                    default: this.addSkill('Admin');
                }
                break;
        }
    }
};
//---------------- Define "Marines" service ----------------//
s.marines = {
    serviceName: 'Marines', // like "in the Navy"
    memberName: 'Marine', // like "Navy Admiral Nelson"
    adjName: 'Marines', // like "the Naval service"
    enlistmentThrow: 9,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 8) { dm += 1; }
        if (attributes.strength >= 8) { dm += 2; }
        return dm;
    },
    survivalThrow: 6,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.endurance >= 8) { dm += 2; }
        return dm;
    },
    commissionThrow: 9,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 7) { dm += 1; }
        return dm;
    },
    promotionThrow: 9,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.social >= 8) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { return ['Cutlass']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.endurance >= 8) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 6);
        if ((sv + dm) >= 6) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 6,
    ranks: {
        0: '',
        1: 'Lieutenant',
        2: 'Captain',
        3: 'Force Comdr',
        4: 'Lt Colonel',
        5: 'Colonel',
        6: 'Brigadier'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.social >= 8) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 9);
        if ((sv + dm) >= 9) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 7) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 9);
        if ((sv + dm) >= 9) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
        if (this.rank == 1) {
            this.addSkill('Revolver');
        }
    },
    musterCash: {
        1: 2000,
        2: 5000,
        3: 5000,
        4: 10000,
        5: 20000,
        6: 30000,
        7: 40000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('intelligence', 1);
                break;
            case 3:
                this.improveAttribute('education', 1);
                break;
            case 4:
            	this.doBladeBenefit.call(this);
                break;
            case 5:
                if (this.benefits.indexOf("Travellers' Aide Society") > -1) {
                    break;
                }
                this.addBenefit.call(this, "Travellers' Aid Society");
                this.TAS = true;
                break;
            case 6:
                this.addBenefit.call(this, 'High Passage');
                break;
            default:
                this.improveAttribute('social', 2);
        }
    },
    canMuster: function (strategy) {
        return strategy == 'TAS' || strategy == 'special';
    },
    acquireSkill: function () {
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.addSkill('Gambling'); break;
                    case 5: this.addSkill('Brawling'); break;
                    default: this.addSkill(cascadeBlade.call(this));
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: if (this.vehicles != '1981') {
                            this.addSkill('ATV');
                        } else {
                            this.addSkill(cascadeVehicle.call(this));
                        }
                        break;
                    case 2: this.addSkill('Vacc Suit'); break;
                    case 3: this.addSkill(cascadeBlade.call(this)); break;
                    case 4: this.addSkill(cascadeGun.call(this)); break;
                    case 5: this.addSkill(cascadeBlade.call(this)); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: if (this.vehicles == '1977') {
                            this.addSkill('ATV');
                        } else {
                            this.addSkill(cascadeVehicle.call(this));
                        }
                        break;
                    case 2: this.addSkill('Mechanical'); break;
                    case 3: this.addSkill('Electronics'); break;
                    case 4: this.addSkill('Tactics'); break;
                    case 5: this.addSkill(cascadeBlade.call(this)); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Tactics'); break;
                    case 3: this.addSkill('Tactics'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Leader'); break;
                    default: this.addSkill('Admin');
                }
                break;
        }
    }
};
//---------------- Define "Army" service ----------------//
s.army = {
    serviceName: 'Army', // like "in the Navy"
    memberName: 'Army', // like "Navy Admiral Nelson"
    adjName: 'Army', // like "the Naval service"
    enlistmentThrow: 5,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.dexterity >= 6) { dm += 1; }
        if (attributes.endurance >= 5) { dm += 2; }
        return dm;
    },
    survivalThrow: 5,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 5) { dm += 2; }
        return dm;
    },
    commissionThrow: 5,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.endurance >= 7) { dm += 1; }
        return dm;
    },
    promotionThrow: 6,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 7) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { return ['Rifle']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 5) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 7,
    ranks: {
        0: 'Trooper',
        1: 'Lieutenant',
        2: 'Captain',
        3: 'Major',
        4: 'Lt Colonel',
        5: 'Colonel',
        6: 'General'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 7) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 6);
        if ((sv + dm) >= 6) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.endurance >= 7) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
        if (this.rank == 1) {
            this.addSkill('SMG');
        }
    },
    musterCash: {
        1: 2000,
        2: 5000,
        3: 10000,
        4: 10000,
        5: 10000,
        6: 20000,
        7: 30000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('intelligence', 1);
                break;
            case 3:
                this.improveAttribute('education', 1);
                break;
            case 4:
            	this.doGunBenefit.call(this);
                break;
            case 5:
                this.addBenefit.call(this, 'High Passage');
                break;
            case 6:
                this.addBenefit.call(this, 'Middle Passage');
                break;
            default:
                this.improveAttribute('social', 1);
        }
    },
    canMuster: function (strategy) {
        return false;
    },
    acquireSkill: function () {
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.addSkill('Gambling'); break;
                    case 5: this.improveAttribute('education', 1); break;
                    default: this.addSkill('Brawling');
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: if (this.vehicles != '1981') {
                            this.addSkill('ATV');
                        } else {
                            this.addSkill(cascadeVehicle.call(this));
                        }
                        break;
                    case 2: this.addSkill('Air/Raft'); break;
                    case 3: this.addSkill(cascadeGun.call(this)); break;
                    case 4: this.addSkill('Fwd Obsvr'); break;
                    case 5: this.addSkill(cascadeBlade.call(this)); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: if (this.vehicles == '1977') {
                            this.addSkill('ATV');
                        } else {
                            this.addSkill(cascadeVehicle.call(this));
                        }
                        break;
                    case 2: this.addSkill('Mechanical'); break;
                    case 3: this.addSkill('Electronics'); break;
                    case 4: this.addSkill('Tactics'); break;
                    case 5: this.addSkill(cascadeBlade.call(this)); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Tactics'); break;
                    case 3: this.addSkill('Tactics'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Leader'); break;
                    default: this.addSkill('Admin');
                }
                break;
        }
    }
};
//---------------- Define "Scouts" service ----------------//
s.scouts = {
    serviceName: 'Scouts', // like "in the Navy"
    memberName: 'Scout', // like "Navy Admiral Nelson"
    adjName: 'Scout', // like "the Naval service"
    enlistmentThrow: 7,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 6) { dm += 1; }
        if (attributes.strength >= 8) { dm += 2; }
        return dm;
    },
    survivalThrow: 7,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.endurance >= 9) { dm += 2; }
        return dm;
    },
    getServiceSkills: function () { return ['Pilot']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.endurance >= 9) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 7);
        if ((sv + dm) >= 7) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 3,
    ranks: { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' },
    checkPromotion: function () {
        return false;
    },
    checkCommission: function() {
        return false;
    },
    doPromotion: function() { return; },
    musterCash: {
        1: 20000,
        2: 20000,
        3: 30000,
        4: 30000,
        5: 50000,
        6: 50000,
        7: 50000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('intelligence', 2);
                break;
            case 3:
                this.improveAttribute('education', 2);
                break;
            case 4:
            	this.doBladeBenefit.call(this);
                break;
            case 5:
            	this.doGunBenefit.call(this);
                break;
            case 6:
                if (this.benefits.indexOf('Scout Ship') > -1) {
                    this.debugHistory('No benefit');
                    break;
                }
                this.addBenefit.call(this, 'Scout Ship');
                this.ship = true;
                break;
            default:
                this.improveAttribute('social', 1);
        }
    },
    canMuster: function (strategy) {
        return strategy == 'ship' || strategy == 'special';
    },
    acquireSkill: function () {
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.improveAttribute('intelligence', 1); break;
                    case 5: this.improveAttribute('education', 1); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill('Air/Raft'); break;
                    case 2: this.addSkill('Vacc Suit'); break;
                    case 3: this.addSkill('Mechanical'); break;
                    case 4: this.addSkill('Navigation'); break;
                    case 5: this.addSkill('Electronics'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: if (this.vehicles == '1977') {
                            this.addSkill('Air/Raft');
                        } else {
                            this.addSkill(cascadeVehicle.call(this));
                        }
                        break;
                    case 2: this.addSkill('Mechanical'); break;
                    case 3: this.addSkill('Electronics'); break;
                    case 4: this.addSkill('Jack-o-T'); break;
                    case 5: this.addSkill('Gunnery'); break;
                    default: this.addSkill('Medical');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Navigation'); break;
                    case 3: this.addSkill('Engineering'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Pilot'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Merchant" service ----------------//
s.merchants = {
    serviceName: 'Merchants', // like "in the Navy"
    memberName: 'Merchant', // like "Navy Admiral Nelson"
    adjName: 'Merchant', // like "the Naval service"
    enlistmentThrow: 7,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.strength >= 7) { dm += 1; }
        if (attributes.intelligence >= 6) { dm += 2; }
        return dm;
    },
    survivalThrow: 5,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 7) { dm += 2; }
        return dm;
    },
    commissionThrow: 4,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 6) { dm += 1; }
        return dm;
    },
    promotionThrow: 10,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 9) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { return []; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 7) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 4,
    ranks: {
        0: '',
        1: '4th Officer',
        2: '3rd Officer',
        3: '2nd Officer',
        4: '1st Officer',
        5: 'Captain',
        6: 'Senior Captain'
    },
    checkPromotion: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 9) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 10);
        if ((sv + dm) >= 10) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 6) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 4);
        if ((sv + dm) >= 4) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
        if (this.rank == 4) {
            this.addSkill('Pilot');
        }
    },
    musterCash: {
        1: 1000,
        2: 5000,
        3: 10000,
        4: 20000,
        5: 20000,
        6: 40000,
        7: 40000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('intelligence', 1);
                break;
            case 3:
                this.improveAttribute('education', 1);
                break;
            case 4:
            	this.doGunBenefit.call(this);
                break;
            case 5:
            	this.doBladeBenefit.call(this);
                break;
            case 6:
                this.addBenefit.call(this, 'Low Passage');
                break;
            default:
                if (this.benefits.indexOf('Free Trader') > -1) {
                    this.mortgages += 1;
                    if (this.mortgage > 0) {
                        this.mortgage -= 10;
                        this.verboseHistory('10 years of mortgage paid off');
                    } else {
                        this.debugHistory('No benefit');
                    }
                } else {
                    this.addBenefit.call(this, 'Free Trader');
                    this.ship = true;
                }
        }
    },
    canMuster: function (strategy) {
        return strategy == 'ship' || strategy == 'special';
    },
    acquireSkill: function () {
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.improveAttribute('strength', 1); break;
                    case 5: this.addSkill(cascadeBlade.call(this)); break;
                    default: this.addSkill('Bribery');
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: if (this.vehicles == '1977') {
                            this.improveAttribute('strength', 1);
                        } else {
                            this.addSkill(cascadeVehicle.call(this));
                        }
                        break;
                    case 2: this.addSkill('Vacc Suit'); break;
                    case 3: this.addSkill('Jack-o-T'); break;
                    case 4: this.addSkill('Steward'); break;
                    case 5: this.addSkill('Electronics'); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Streetwise'); break;
                    case 2: this.addSkill('Mechanical'); break;
                    case 3: this.addSkill('Electronics'); break;
                    case 4: this.addSkill('Navigation'); break;
                    case 5: this.addSkill('Gunnery'); break;
                    default: this.addSkill('Medical');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Navigation'); break;
                    case 3: this.addSkill('Engineering'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Pilot'); break;
                    default: this.addSkill('Admin');
                }
                break;
        }
    }
};
//---------------- Define "Other" service ----------------//
s.other = {
    serviceName: 'other service', // like "in the Navy"
    memberName: '', // like "Navy Admiral Nelson"
    adjName: 'other', // like "the Naval service"
    enlistmentThrow: 3,
    enlistmentDM: function (attributes) {
        var dm = 0;
        return dm;
    },
    survivalThrow: 5,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 9) { dm += 2; }
        return dm;
    },
    getServiceSkills: function () { return []; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 9) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 5,
    ranks: { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' },
    checkPromotion: function () {
        return false;
    },
    checkCommission: function () {
        return false;
    },
    doPromotion: function() { return; },
    musterCash: {
        1: 1000,
        2: 5000,
        3: 10000,
        4: 10000,
        5: 10000,
        6: 50000,
        7: 100000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('intelligence', 1);
                break;
            case 3:
                this.improveAttribute('education', 1);
                break;
            case 4:
            	this.doGunBenefit.call(this);
                break;
            case 5:
                this.addBenefit.call(this, 'High Passage');
                break;
            default:
                this.debugHistory('No benefit');
                break;
        }
    },
    canMuster: function (strategy) {
        return false;
    },
    acquireSkill: function () {
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.addSkill(cascadeBlade.call(this)); break;
                    case 5: this.addSkill('Brawling'); break;
                    default: this.improveAttribute('social', -1);
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: if (this.vehicles == '1977') {
                            this.addSkill('Forgery');
                        } else {
                            this.addSkill(cascadeVehicle.call(this));
                        }
                        break;
                    case 2: this.addSkill('Gambling'); break;
                    case 3: this.addSkill('Brawling'); break;
                    case 4: this.addSkill('Bribery'); break;
                    case 5: this.addSkill(cascadeBlade.call(this)); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Streetwise'); break;
                    case 2: this.addSkill('Mechanical'); break;
                    case 3: this.addSkill('Electronics'); break;
                    case 4: this.addSkill('Gambling'); break;
                    case 5: this.addSkill('Brawling'); break;
                    default: this.addSkill('Forgery');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Forgery'); break;
                    case 3: this.addSkill('Electronics'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Streetwise'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Pirate" service ----------------//
s.pirates = {
    serviceName: 'Pirate', // like "in the Navy"
    memberName: 'Pirate', // like "Navy Admiral Nelson"
    adjName: "Pirate", // like "the Naval service"
    enlistmentThrow: 7,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.social <= 7) { dm += 1; }
        if (attributes.endurance >= 9) { dm += 2; }
        return dm;
    },
    survivalThrow: 6,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 8) { dm += 2; }
        return dm;
    },
    commissionThrow: 9,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.strength >= 10) { dm += 1; }
        return dm;
    },
    promotionThrow: 8,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 9) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { return ['Brawling']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 8) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 7,
    ranks: {
        0: 'Henchmen',
        1: 'Corporal',
        2: 'Sergeant',
        3: 'Lt Cmdr',
        4: 'Leuitenant',
        5: 'Leader',
        6: 'Leader'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 9) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 8);
        if ((sv + dm) >= 8) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.strength >= 10) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 10);
        if ((sv + dm) >= 10) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
        if (this.rank == 4) {
            this.addSkill('Pilot');
        }
    },
    musterCash: {
        1: 0,
        2: 0,
        3: 1000,
        4: 10000,
        5: 50000,
        6: 50000,
        7: 50000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('intelligence', 1);
                break;
            case 3:
                this.doGunBenefit.call(this);
                break;
            case 4:
                break;
            case 5:
                this.improveAttribute('social', -1);
                break;
            case 6:
                this.addBenefit.call(this, 'Mid Passage');
                break;
            default:
                if (this.benefits.indexOf('Corsair') > -1) {
                    this.debugHistory('No benefit');
                    break;
                }
                this.addBenefit.call(this, 'Corsair');
                this.ship = true;
        }
    },
    canMuster: function (strategy) {
        return strategy == 'ship' || strategy == 'special';
    },
    acquireSkill: function () {
        // Skills acquired during a term of service.
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.addSkill('Gambling'); break;
                    case 5: this.addSkill('Brawling'); break;
                    default: this.addSkill(cascadeBlade.call(this));
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeBlade.call(this)); break;
                    case 2: this.addSkill('Vacc Suit'); break;
                    case 3: this.addSkill(cascadeGun.call(this)); break;
                    case 4: this.addSkill('Gunnery'); break;
                    case 5: this.addSkill('Zero-G Cbt'); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Streetwise'); break;
                    case 2: this.addSkill('Gunnery'); break;
                    case 3: this.addSkill('Engineering'); break;
                    case 4: this.addSkill('Ship Tactic'); break;
                    case 5: this.addSkill('Tactics'); break;
                    default: this.addSkill('Mechanical');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Navigation'); break;
                    case 2: this.addSkill('Pilot'); break;
                    case 3: this.addSkill('Forgery'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Leader'); break;
                    default: this.addSkill('Electronics');
                }
                break;
        }
    }
};
//---------------- Define "Belter" service ----------------//
s.belters = {
    serviceName: 'Belter', // like "in the Navy"
    memberName: 'Belter', // like "Navy Admiral Nelson"
    adjName: "Belt", // like "the Naval service"
    enlistmentThrow: 7,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.dexterity >= 10) { dm += 1; }
        if (attributes.strength >= 8) { dm += 2; }
        return dm;
    },
    survivalThrow: 9,
    survivalDM: function (attributes) {
        var dm = 0;
//        if (attributes.intelligence >= 8) { dm += 2; }
        return dm;
    },
    commissionThrow: 9,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.strength >= 10) { dm += 1; }
        return dm;
    },
    promotionThrow: 8,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 9) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { return ['Vacc Suit']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
		dm = this.terms;
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 9);
        if ((sv + dm) >= 9) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 7,
    ranks: {
        0: '',
        1: '',
        2: '',
        3: '',
        4: '',
        5: '',
        6: ''
    },
    checkPromotion: function () {
        return false;
    },
    checkCommission: function() {
        return false;
    },
    doPromotion: function() {
        return;
    },
    musterCash: {
        1: 0,
        2: 0,
        3: 1000,
        4: 10000,
        5: 100000,
        6: 100000,
        7: 100000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('intelligence', 1);
                break;
            case 3:
                this.doGunBenefit.call(this);
                break;
            case 4:
                this.addBenefit.call(this, 'High Passage');
                break;
            case 5:
                if (this.benefits.indexOf("Travellers' Aide Society") > -1) {
                    break;
                }
                this.addBenefit.call(this, "Travellers' Aid Society");
                this.TAS = true;
                break;
            case 6:
                if (this.benefits.indexOf('Seeker') > -1) {
                    this.debugHistory('No benefit');
                    break;
                }
                this.addBenefit.call(this, 'Seeker');
                this.ship = true;
            default:
                break;
        }
    },
    canMuster: function (strategy) {
        return strategy == 'ship' || strategy == 'special';
    },
    acquireSkill: function () {
        // Skills acquired during a term of service.
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.addSkill('Gambling'); break;
                    case 5: this.addSkill('Brawling'); break;
                    default: this.addSkill('Vacc Suit');
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill('Vacc Suit'); break;
                    case 2: this.addSkill('Vacc Suit'); break;
                    case 3: this.addSkill('Prospecting'); break;
                    case 4: this.addSkill('Fwd Obsvr'); break;
                    case 5: this.addSkill('Prospecting'); break;
                    default: this.addSkill("Ship's Boat");
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill("Ship's Boat"); break;
                    case 2: this.addSkill('Electronics'); break;
                    case 3: this.addSkill('Prospecting'); break;
                    case 4: this.addSkill('Mechanical'); break;
                    case 5: this.addSkill('Prospecting'); break;
                    default: this.addSkill('Instruction');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Navigation'); break;
                    case 2: this.addSkill('Medical'); break;
                    case 3: this.addSkill('Pilot'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Engineering'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Sailor" service ----------------//
s.sailors = {
    serviceName: 'Wet Navy', // like "in the Navy"
    memberName: 'Wet Navy', // like "Navy Admiral Nelson"
    adjName: "Wet Naval", // like "the Naval service"
    enlistmentThrow: 6,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.endurance >= 10) { dm += 1; }
        if (attributes.strength >= 8) { dm += 2; }
        return dm;
    },
    survivalThrow: 5,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 8) { dm += 2; }
        return dm;
    },
    commissionThrow: 9,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.strength >= 10) { dm += 1; }
        return dm;
    },
    promotionThrow: 8,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 9) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { return ['Liaison']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.endurance >= 5) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 6,
    ranks: {
        0: 'Sailor',
        1: 'Ensign',
        2: 'Lieutenant',
        3: 'Lt Cmdr',
        4: 'Commander',
        5: 'Captain',
        6: 'Admiral'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 9) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 8) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 6);
        if ((sv + dm) >= 6) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
        return;
    },
    musterCash: {
        1: 2000,
        2: 5000,
        3: 10000,
        4: 10000,
        5: 10000,
        6: 20000,
        7: 30000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('education', 1);
                break;
            case 3:
                this.doGunBenefit.call(this);
                break;
            case 4:
                this.doGunBenefit.call(this);
                break;
            case 5:
                this.addBenefit.call(this, 'High Passage');
                break;
            case 6:
                this.addBenefit.call(this, 'High Passage');
                break;
            default:
                this.improveAttribute('social', 1);
        }
    },
    canMuster: function (strategy) {
        return false;
    },
    acquireSkill: function () {
        // Skills acquired during a term of service.
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.addSkill('Gambling'); break;
                    case 5: this.addSkill('Brawling'); break;
                    default: this.addSkill('Carousing');
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeGun.call(this)); break;
                    case 2: this.addSkill('Commo'); break;
                    case 3: this.addSkill('Fwd Obsvr'); break;
                    case 4: this.addSkill(cascadeVehicle.call(this)); break;
                    case 5: this.addSkill(cascadeVehicle.call(this)); break;
                    default: this.addSkill('Battle Dress');
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeWatercraft.call(this)); break;
                    case 2: this.addSkill('Electronics'); break;
                    case 3: this.addSkill('Mechanical'); break;
                    case 4: this.addSkill('Gravitics'); break;
                    case 5: this.addSkill('Navigation'); break;
                    default: this.addSkill('Demolition');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Vehicle'); break;
                    case 3: this.addSkill('Streetwise'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Admin'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Diplomat" service ----------------//
s.diplomats = {
    serviceName: 'Diplomat Service', // like "in the Navy"
    memberName: 'Diplomat', // like "Navy Admiral Nelson"
    adjName: "Diplomat", // like "the Naval service"
    enlistmentThrow: 8,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 8) { dm += 1; }
        if (attributes.social >= 9) { dm += 2; }
        return dm;
    },
    survivalThrow: 3,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 9) { dm += 2; }
        return dm;
    },
    commissionThrow: 5,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 8) { dm += 1; }
        return dm;
    },
    promotionThrow: 10,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.social >= 10) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { return ['Liaison']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 9) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 3);
        if ((sv + dm) >= 3) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 5,
    ranks: {
        0: 'Attache',
        1: '3rd Secretary',
        2: '2nd Secretary',
        3: '1st Secretary',
        4: 'Counselor',
        5: 'Minister',
        6: 'Ambassador'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.social >= 10) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 10);
        if ((sv + dm) >= 10) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 9) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
		return;
    },
    musterCash: {
        1: 10000,
        2: 10000,
        3: 10000,
        4: 20000,
        5: 50000,
        6: 60000,
        7: 70000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('intelligence', 1);
                break;
            case 3:
                this.improveAttribute('education', 2);
                break;
            case 4:
                this.doGunBenefit.call(this);
                break;
            case 5:
                this.improveAttribute('social', 1);
                break;
            case 6:
                this.addBenefit.call(this, 'High Passage');
                break;
            default:
                if (this.benefits.indexOf("Travellers' Aide Society") > -1) {
                    break;
                }
                this.addBenefit.call(this, "Travellers' Aid Society");
                this.TAS = true;
                break;
        }
    },
    canMuster: function (strategy) {
        return false;
    },
    acquireSkill: function () {
        // Skills acquired during a term of service.
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('intelligence', 1); break;
                    case 4: this.addSkill(cascadeBlade.call(this)); break;
                    case 5: this.addSkill(cascadeGun.call(this)); break;
                    default: this.addSkill('Carousing');
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.improveAttribute('intelligence', 1); break;
                    case 2: this.addSkill('Vacc Suit'); break;
                    case 3: this.addSkill(cascadeVehicle.call(this)); break;
                    case 4: this.addSkill(cascadeVehicle.call(this)); break;
                    case 5: this.addSkill('Gambling'); break;
                    default: this.addSkill('Computer');
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Forgery'); break;
                    case 2: this.addSkill('Streetwise'); break;
                    case 3: this.addSkill('Interrogation'); break;
                    case 4: this.addSkill('Recruiting'); break;
                    case 5: this.addSkill('Instruction'); break;
                    default: this.addSkill('Admin');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Liaison'); break;
                    case 2: this.addSkill('Liaison'); break;
                    case 3: this.addSkill('Admin'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.improveAttribute('social', 1); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Doctors" service ----------------//
s.doctors = {
    serviceName: 'Medical Field', // like "in the Navy"
    memberName: 'Doctor', // like "Navy Admiral Nelson"
    adjName: 'Medical', // like "the Naval service"
    enlistmentThrow: 9,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 8) { dm += 1; }
        if (attributes.dexterity >= 9) { dm += 2; }
        return dm;
    },
    survivalThrow: 5,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence>= 8) { dm += 2; }
        return dm;
    },
    getServiceSkills: function () { return ['Medical']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 8) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 7);
        if ((sv + dm) >= 7) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 3,
    ranks: { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' },
    checkPromotion: function () {
        return false;
    },
    checkCommission: function() {
        return false;
    },
    doPromotion: function() { return; },
    musterCash: {
        1: 20000,
        2: 20000,
        3: 20000,
        4: 30000,
        5: 40000,
        6: 60000,
        7: 1000000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('education', 1);
                break;
            case 3:
                this.improveAttribute('education', 1);
                break;
            case 4:
            	this.doGunBenefit.call(this);
                break;
            case 5:
                if (this.benefits.indexOf('Instruments') > -1) {
                    this.debugHistory('No benefit');
                    break;
                }
                this.addBenefit.call(this, 'Instruments');
                break;
            case 6:
                this.addBenefit.call(this, 'Mid Passage');
                break;
            default:
                this.improveAttribute('social', 1);
        }
    },
    canMuster: function (strategy) {
        return strategy == 'ship' || strategy == 'special';
    },
    acquireSkill: function () {
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.improveAttribute('intelligence', 1); break;
                    case 5: this.improveAttribute('education', 1); break;
                    default: this.improveAttribute('social', 1);
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.improveAttribute('dexterity', 1); break;
                    case 2: this.addSkill('Electronics'); break;
                    case 3: this.addSkill('Medical'); break;
                    case 4: this.addSkill('Streetwise'); break;
                    case 5: this.addSkill('Medical'); break;
                    default: this.addSkill(cascadeBlade.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Medical'); break;
                    case 3: this.addSkill('Mechanical'); break;
                    case 4: this.addSkill('Electronics'); break;
                    case 5: this.addSkill('Computer'); break;
                    default: this.addSkill('Admin');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Medical'); break;
                    case 3: this.addSkill('Admin'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.improveAttribute('intelligence',1); break;
                    default: this.improveAttribute('education',1);
                }
                break;
        }
    }
};
//---------------- Define "Flyer" service ----------------//
s.flyers = {
    serviceName: 'Aerospace Force', // like "in the Navy"
    memberName: 'Aerospace', // like "Navy Admiral Nelson"
    adjName: "Aerospace", // like "the Naval service"
    enlistmentThrow: 6,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.strength >= 7) { dm += 1; }
        if (attributes.dexterity >= 9) { dm += 2; }
        return dm;
    },
    survivalThrow: 5,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.dexterity >= 8) { dm += 2; }
        return dm;
    },
    commissionThrow: 5,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 6) { dm += 1; }
        return dm;
    },
    promotionThrow: 8,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 8) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { 
		result = '';
		result = cascadeServiceAircraft.call(this);
		return [result]; 
	},
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.dexterity >= 8) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 6,
    ranks: {
        0: 'Airmen',
        1: 'Pilot',
        2: 'Flight Leader',
        3: 'Sqdrn Leader',
        4: 'Staff Major',
        5: 'Group Leader',
        6: 'Air Marshal'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 8) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 8);
        if ((sv + dm) >= 8) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 5) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
        return;
    },
    musterCash: {
        1: 2000,
        2: 5000,
        3: 10000,
        4: 10000,
        5: 10000,
        6: 20000,
        7: 30000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('education', 1);
                break;
            case 3:
                this.doGunBenefit.call(this);
                break;
            case 4:
                this.doGunBenefit.call(this);
                break;
            case 5:
                this.addBenefit.call(this, 'High Passage');
                break;
            case 6:
                this.addBenefit.call(this, 'Mid Passage');
                break;
            default:
                this.improveAttribute('social', 1);
        }
    },
    canMuster: function (strategy) {
        return false;
    },
    acquireSkill: function () {
        // Skills acquired during a term of service.
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.addSkill('Gambling'); break;
                    case 5: this.addSkill('Brawling'); break;
                    default: this.addSkill('Carousing');
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill('Brawling'); break;
                    case 2: this.addSkill('Vacc Suit'); break;
                    case 3: this.addSkill(cascadeGun.call(this)); break;
                    case 4: this.addSkill(cascadeVehicle.call(this)); break;
                    case 5: this.addSkill(cascadeVehicle.call(this)); break;
                    default: this.addSkill(cascadeVehicle.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeAircraft.call(this)); break;
                    case 2: this.addSkill('Mechanical'); break;
                    case 3: this.addSkill('Electronics'); break;
                    case 4: this.addSkill('Gravitics'); break;
                    case 5: this.addSkill(cascadeGun.call(this)); break;
                    default: this.addSkill('Survival');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Leader'); break;
                    case 3: this.addSkill('Pilot'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Admin'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Barbarians" service ----------------//
s.barbarians = {
    serviceName: 'Barbarian', // like "in the Navy"
    memberName: 'Barbarian', // like "Navy Admiral Nelson"
    adjName: "Barbarian", // like "the Naval service"
    enlistmentThrow: 5,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.endurance >= 9) { dm += 1; }
        if (attributes.strength >= 10) { dm += 2; }
        return dm;
    },
    survivalThrow: 6,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.strength >= 8) { dm += 2; }
        return dm;
    },
    commissionThrow: 6,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.strength >= 10) { dm += 1; }
        return dm;
    },
    promotionThrow: 9,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 6) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { 
		result = 'Sword';
		return [result]; 
	},
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.strength >= 8) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 6);
        if ((sv + dm) >= 6) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 6,
    ranks: {
        0: 'Barbarian',
        1: 'Barbarian',
        2: 'Warrior',
        3: 'Warrior',
        4: 'Warrior',
        5: 'Chief',
        6: 'Chief'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 6) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 9);
        if ((sv + dm) >= 9) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.strength >= 8) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 6);
        if ((sv + dm) >= 6) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
        if (this.rank == 2) {
            this.addSkill(cascadeBlade.call(this));
        } else if (this.rank == 5) {
            this.addSkill('leader');
        }
        return;
    },
    musterCash: {
        1: 0,
        2: 0,
        3: 1000,
        4: 2000,
        5: 3000,
        6: 4000,
        7: 5000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.doBladeBenefit.call(this);
                break;
            case 3:
                this.doBladeBenefit.call(this);
                break;
            case 4:
                this.doBladeBenefit.call(this);
                break;
            case 5:
                break;
            case 6:
                this.addBenefit.call(this, 'High Passage');
                break;
            default:
                this.addBenefit.call(this, 'High Passage');
        }
    },
    canMuster: function (strategy) {
        return false;
    },
    acquireSkill: function () {
        // Skills acquired during a term of service.
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('strength', 2); break;
                    case 3: this.improveAttribute('strength', 1); break;
                    case 4: this.addSkill('Carousing'); break;
                    case 5: this.improveAttribute('dexterity',1); break;
                    default: this.improveAttribute('endurance',1);
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill('Brawling'); break;
                    case 2: this.addSkill(cascadeBlade.call(this)); break;
                    case 3: this.addSkill(cascadeBlade.call(this)); break;
                    case 4: this.addSkill(cascadeBow.call(this)); break;
                    case 5: this.addSkill(cascadeBow.call(this)); break;
                    default: this.addSkill(cascadeGun.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeBlade.call(this)); break;
                    case 2: this.addSkill('Mechanical'); break;
                    case 3: this.addSkill('Survival'); break;
                    case 4: this.addSkill('Recon'); break;
                    case 5: this.addSkill('Streetwise'); break;
                    default: this.addSkill(cascadeBow.call(this));
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Interrogation'); break;
                    case 3: this.addSkill('Tactics'); break;
                    case 4: this.addSkill('Leader'); break;
                    case 5: this.addSkill('Instruction'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Bureaucrats" service ----------------//
s.bureaucrats = {
    serviceName: 'Bureaucracy', // like "in the Navy"
    memberName: 'Bureaucrat', // like "Navy Admiral Nelson"
    adjName: "Bureaucracy", // like "the Naval service"
    enlistmentThrow: 5,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 8) { dm += 1; }
        if (attributes.strength <= 8) { dm += 2; }
        return dm;
    },
    survivalThrow: 4,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 10) { dm += 2; }
        return dm;
    },
    commissionThrow: 6,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.social >= 9) { dm += 1; }
        return dm;
    },
    promotionThrow: 7,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 9) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { return []; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 10) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 4);
        if ((sv + dm) >= 4) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 7,
    ranks: {
        0: 'Bureaucrat',
        1: 'Clerk',
        2: 'Supervisor',
        3: 'Asst Manager',
        4: 'Manager',
        5: 'Executive',
        6: 'Director'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 9) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 7);
        if ((sv + dm) >= 7) {
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.social >= 9) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 6);
        if ((sv + dm) >= 6) {
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
		return;
    },
    musterCash: {
        1: 0,
        2: 0,
        3: 10000,
        4: 10000,
        5: 40000,
        6: 40000,
        7: 80000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.addBenefit.call(this, 'Mid Passage');
                break;
            case 3:
                break;
            case 4:
                if (this.benefits.indexOf("Watch") > -1) {
                    break;
                }
                this.addBenefit.call(this, "Watch");
                break;
            case 5:
                break;
            case 6:
                this.addBenefit.call(this, 'High Passage');
                break;
            default:
                this.improveAttribute('social', 1);
                break;
        }
    },
    canMuster: function (strategy) {
        return false;
    },
    acquireSkill: function () {
        // Skills acquired during a term of service.
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('endurance', 1); break;
                    case 2: this.improveAttribute('education', 1); break;
                    case 3: this.improveAttribute('intelligence', 1); break;
                    case 4: this.addSkill('Brawling'); break;
                    case 5: this.addSkill('Carousing'); break;
                    default: this.improveAttribute('dexterity', 1);
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeGun.call(this)); break;
                    case 2: this.addSkill(cascadeVehicle.call(this)); break;
                    case 3: this.addSkill(cascadeBlade.call(this)); break;
                    case 4: this.addSkill('Instruction'); break;
                    case 5: this.addSkill(cascadeVehicle.call(this)); break;
                    default: this.improveAttribute('education',1);
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Recruiting'); break;
                    case 2: this.addSkill(cascadeVehicle.call(this)); break;
                    case 3: this.addSkill('Liaison'); break;
                    case 4: this.addSkill('Interrogation'); break;
                    case 5: this.addSkill('Admin'); break;
                    default: this.addSkill('Admin');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Admin'); break;
                    case 2: this.addSkill('Admin'); break;
                    case 3: this.addSkill('Computer'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Admin'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Rogue" service ----------------//
s.rogues = {
    serviceName: 'criminal life', // like "in the Navy"
    memberName: 'Rogue', // like "Navy Admiral Nelson"
    adjName: 'criminal', // like "the Naval service"
    enlistmentThrow: 6,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.social <= 8) { dm += 1; }
        if (attributes.endurance >= 7) { dm += 2; }
        return dm;
    },
    survivalThrow: 6,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 9) { dm += 2; }
        return dm;
    },
    getServiceSkills: function () { return ['Streetwise']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 9) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 6);
        if ((sv + dm) >= 6) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 6,
    ranks: { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' },
    checkPromotion: function () {
        return false;
    },
    checkCommission: function () {
        return false;
    },
    doPromotion: function() { return; },
    musterCash: {
        1: 0,
        2: 0,
        3: 10000,
        4: 10000,
        5: 50000,
        6: 100000,
        7: 100000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.improveAttribute('social', 1);
                break;
            case 3:
            	this.doGunBenefit.call(this);
                break;
            case 4:
            	this.doBladeBenefit.call(this);
                break;
            case 5:
                this.addBenefit.call(this, 'High Passage');
                break;
            default:
                if (this.benefits.indexOf("Travellers' Aide Society") > -1) {
                    break;
                }
                this.addBenefit.call(this, "Travellers' Aid Society");
                this.TAS = true;
                break;
        }
    },
    canMuster: function (strategy) {
        return false;
    },
    acquireSkill: function () {
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.improveAttribute('intelligence', 1); break;
                    case 5: this.addSkill('Brawling'); break;
                    default: this.addSkill('Carousing');
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeBlade.call(this)); break;
                    case 2: this.addSkill(cascadeGun.call(this)); break;
                    case 3: this.addSkill('Demolition'); break;
                    case 4: this.addSkill(cascadeVehicle.call(this)); break;
                    case 5: this.improveAttribute('education',1); break;
                    default: this.addSkill(cascadeVehicle.call(this));
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Streetwise'); break;
                    case 2: this.addSkill('Forgery'); break;
                    case 3: this.addSkill('Bribery'); break;
                    case 4: this.addSkill('Carousing'); break;
                    case 5: this.addSkill('Liaison'); break;
                    default: this.addSkill('Ship Tactics');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Bribery'); break;
                    case 3: this.addSkill('Electronics'); break;
                    case 4: this.addSkill('Forgery'); break;
                    case 5: this.addSkill('Computer'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Noble" service ----------------//
s.nobles = {
    serviceName: 'Nobility', // like "in the Navy"
    memberName: 'Noble', // like "Navy Admiral Nelson"
    adjName: "Nobility", // like "the Naval service"
    enlistmentThrow: 3,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.social <= 9) { dm -= 12; }
        if (attributes.social >= 10) { dm += 12; }
        return dm;
    },
    survivalThrow: 3,
    survivalDM: function (attributes) {
        return 0;
    },
    commissionThrow: 5,
    commissionDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 9) { dm += 1; }
        return dm;
    },
    promotionThrow: 12,
    promotionDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 10) { dm += 1; }
        return dm;
    },
    getServiceSkills: function () { 
		return []; 
	},
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 3);
        if ((sv + dm) >= 3) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 5,
    ranks: {
        0: 'A Gentry',
        1: 'B Knight',
        2: 'C Baron',
        3: 'D Marquis',
        4: 'E Count',
        5: 'F Duke',
        6: 'F Duke (sector)'
    },
    checkPromotion: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.intelligence >= 10) { dm += 1; }
        this.verboseHistory('Promotion roll ' + sv + ' + ' + dm + ' vs ' + 12);
        if ((sv + dm) >= 12) {
            if (this.social < 16) {
               this.improveAttribute('social',1);
            }
            return true;
        } else {
            return false;
        }
    },
    checkCommission: function() {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 9) { dm += 1; }
        this.verboseHistory('Commission roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            if (this.social < 16) {
               this.improveAttribute('social',1);
            }
            return true;
        } else {
            return false;
        }
    },
    doPromotion: function() {
        var rank_social = this.rank + 10;
        if (this.attributes['social'] < rank_social) {
            this.attributes['social'] = rank_social;
        }
    },
    musterCash: {
        1: 10000,
        2: 50000,
        3: 50000,
        4: 100000,
        5: 100000,
        6: 100000,
        7: 200000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'High Passage');
                break;
            case 2:
                this.addBenefit.call(this, 'High Passage');
                break;
            case 3:
                this.doGunBenefit.call(this);
                break;
            case 4:
                this.doBladeBenefit.call(this);
                break;
            case 5:
                if (this.benefits.indexOf("Travellers' Aide Society") > -1) {
                    break;
                }
                this.addBenefit.call(this, "Travellers' Aid Society");
                this.TAS = true;
                break;
            default:
                if (this.benefits.indexOf('Yacht') > -1) {
                    this.debugHistory('No benefit');
                    break;
                }
                this.addBenefit.call(this, 'Yacht');
                this.ship = true;
                break;
        }
    },
    canMuster: function (strategy) {
        return strategy == 'ship' || strategy == 'special';
    },
    acquireSkill: function () {
        // Skills acquired during a term of service.
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.improveAttribute('intelligence',1); break;
                    case 5: this.addSkill('Carousing'); break;
                    default: this.addSkill('Brawling');
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeGun.call(this)); break;
                    case 2: this.addSkill(cascadeBlade.call(this)); break;
                    case 3: this.addSkill('Hunting'); break;
                    case 4: this.addSkill(cascadeVehicle.call(this)); break;
                    case 5: this.addSkill('Bribery'); break;
                    default: this.improveAttribute('dexterity',1);
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Pilot'); break;
                    case 2: this.addSkill("Ship's Boat"); break;
                    case 3: this.addSkill(cascadeVehicle.call(this)); break;
                    case 4: this.addSkill('Navigation'); break;
                    case 5: this.addSkill('Engineering'); break;
                    default: this.addSkill('Leader');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Computer'); break;
                    case 3: this.addSkill('Admin'); break;
                    case 4: this.addSkill('Liaison'); break;
                    case 5: this.addSkill('Leader'); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Scientists" service ----------------//
s.scientists = {
    serviceName: 'field of science', // like "in the Navy"
    memberName: 'Scientist', // like "Navy Admiral Nelson"
    adjName: 'scientific study', // like "the Naval service"
    enlistmentThrow: 6,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.intelligence >= 9) { dm += 1; }
        if (attributes.education >= 10) { dm += 2; }
        return dm;
    },
    survivalThrow: 5,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.education >= 9) { dm += 2; }
        return dm;
    },
    getServiceSkills: function () { return ['Computer']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.education >= 9) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 5);
        if ((sv + dm) >= 5) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 4,
    ranks: { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' },
    checkPromotion: function () {
        return false;
    },
    checkCommission: function () {
        return false;
    },
    doPromotion: function() { return; },
    musterCash: {
        1: 1000,
        2: 2000,
        3: 5000,
        4: 10000,
        5: 20000,
        6: 30000,
        7: 40000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.addBenefit.call(this, 'Mid Passage');
                break;
            case 3:
                this.addBenefit.call(this, 'High Passage');
                break;
            case 4:
                this.improveAttribute('social', 1);
                break;
            case 5:
            	this.doGunBenefit.call(this);
                break;
            default:
                if (this.benefits.indexOf('Lab Ship') > -1) {
                    this.debugHistory('No benefit');
                    break;
                }
                this.addBenefit.call(this, 'Lab Ship');
                this.ship = true;
                break;
        }
    },
    canMuster: function (strategy) {
        return strategy == 'ship' || strategy == 'special';
    },
    acquireSkill: function () {
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.improveAttribute('intelligence', 1); break;
                    case 5: this.improveAttribute('education', 1); break;
                    default: this.addSkill('Carousing');
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeGun.call(this)); break;
                    case 2: this.addSkill(cascadeBlade.call(this)); break;
                    case 3: this.addSkill(cascadeVehicle.call(this)); break;
                    case 4: this.addSkill('Jack-o-T'); break;
                    case 5: this.addSkill('Navigation'); break;
                    default: this.addSkill('Survival');
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Mechanical'); break;
                    case 2: this.addSkill('Electronics'); break;
                    case 3: this.addSkill('Gravitics'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.improveAttribute('intelligence',1); break;
                    default: this.improveAttribute('education',1);
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Computer'); break;
                    case 3: this.addSkill('Admin'); break;
                    case 4: this.addSkill('Leader'); break;
                    case 5: this.improveAttribute('intelligence',1); break;
                    default: this.addSkill('Jack-o-T');
                }
                break;
        }
    }
};
//---------------- Define "Hunters" service ----------------//
s.hunters = {
    serviceName: 'Hunters', // like "in the Navy"
    memberName: 'Hunter', // like "Navy Admiral Nelson"
    adjName: 'Hunting business', // like "the Naval service"
    enlistmentThrow: 9,
    enlistmentDM: function (attributes) {
        var dm = 0;
        if (attributes.dexterity >= 10) { dm += 1; }
        if (attributes.endurance >= 9) { dm += 2; }
        return dm;
    },
    survivalThrow: 6,
    survivalDM: function (attributes) {
        var dm = 0;
        if (attributes.strength >= 10) { dm += 2; }
        return dm;
    },
    getServiceSkills: function () { return ['Hunting']; },
    checkSurvival: function () {
        var dm = 0;
        var sv = roll(2);
        if (this.attributes.strength >= 10) { dm += 2; }
        this.verboseHistory('Survival roll ' + sv + ' + ' + dm + ' vs ' + 6);
        if ((sv + dm) >= 6) {
            return true;
        } else {
            return false;
        }
    },
    reenlistThrow: 3,
    ranks: { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' },
    checkPromotion: function () {
        return false;
    },
    checkCommission: function() {
        return false;
    },
    doPromotion: function() { return; },
    musterCash: {
        1: 1000,
        2: 1000,
        3: 5000,
        4: 5000,
        5: 10000,
        6: 100000,
        7: 100000
    },
    musterBenefits: function (dm) {
        switch(roll(1) + dm) {
            case 1:
                this.addBenefit.call(this, 'Low Passage');
                break;
            case 2:
                this.addBenefit.call(this, 'High Passage');
                break;
            case 3:
            	this.doGunBenefit.call(this);
                break;
            case 4:
            	this.doGunBenefit.call(this);
                break;
            case 5:
            	this.doGunBenefit.call(this);
                break;
            default:
                if (this.benefits.indexOf('Safari Ship') > -1) {
                    this.debugHistory('No benefit');
                    break;
                }
                this.addBenefit.call(this, 'Safari Ship');
                this.ship = true;
                break;
        }
    },
    canMuster: function (strategy) {
        return strategy == 'ship' || strategy == 'special';
    },
    acquireSkill: function () {
        switch(this.whichSkillTable.call(this)) {
            case 1:
                switch(roll(1)) {
                    case 1: this.improveAttribute('strength', 1); break;
                    case 2: this.improveAttribute('dexterity', 1); break;
                    case 3: this.improveAttribute('endurance', 1); break;
                    case 4: this.improveAttribute('intelligence', 1); break;
                    case 5: this.addSkill(cascadeGun.call(this)); break;
                    default: this.addSkill(cascadeBlade.call(this));
                }
                break;
            case 2:
                switch(roll(1)) {
                    case 1: this.addSkill(cascadeGun.call(this)); break;
                    case 2: this.addSkill(cascadeBlade.call(this)); break;
                    case 3: this.addSkill('Survival'); break;
                    case 4: this.addSkill('Hunting'); break;
                    case 5: this.addSkill(cascadeVehicle.call(this)); break;
                    default: this.addSkill('Hunting');
                }
                break;
            case 3:
                switch(roll(1)) {
                    case 1: this.addSkill('Mechanical'); break;
                    case 2: this.addSkill('Electronics'); break;
                    case 3: this.addSkill('Gravitics'); break;
                    case 4: this.addSkill('Computer'); break;
                    case 5: this.addSkill('Hunting'); break;
                    default: this.addSkill('Admin');
                }
                break;
            case 4:
                switch(roll(1)) {
                    case 1: this.addSkill('Medical'); break;
                    case 2: this.addSkill('Computer'); break;
                    case 3: this.addSkill('Hunting'); break;
                    case 4: this.addSkill('Leader'); break;
                    case 5: this.addSkill('Survival'); break;
                    default: this.addSkill('Admin');
                }
                break;
        }
    }
};


String.prototype.capitalize = function() {
    // Accept "word" and return "Word".
    return this.charAt(0).toUpperCase() + this.slice(1);
};

function rndInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function arnd(a) {
    // Return random element of array a.
    var i = Math.floor(Math.random() * (a.length));
    if (typeof a[i] === 'function') {
        return a[i]();
    }
    return a[i];
}

function roll(rolls) {
    // Return total of six-sided dice rolls.
    var total = 0;
    for (var i = 0; i < rolls; i++) {
        total += Math.floor(Math.random() * 6 + 1);
    }
    return total;
}

function decToHex(n) {
    // Convert decimal number to hexadecimal.
    return n.toString(16).toUpperCase();
}

function numCommaSep(n) {
    // Format numbers like 1,000,000.
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function intToOrdinal(i) {
    switch (i) {
        case 1: return 'first';
        case 2: return 'second';
        case 3: return 'third';
        case 4: return 'fourth';
        case 5: return 'fifth';
        case 6: return 'sixth';
        case 7: return 'seventh';
        case 8: return 'eighth';
        case 9: return 'ninth';
        case 10: return 'tenth';
        default: return i + 'th';
    }
}

function generateName(gender) {
    var given = [];
    if (gender == 'female') { // Female names
        given = ['Alice', 'Ananya', 'Beatriz', 'Cai', 'Chloe', 'Darpana', 'Elena', 'Emily', 'Emma', 'Esperanza', 'Fang', 'Fatima', 'Freja', 'Harper', 'Ida', 'Isidora', 'Kana', 'Kayla', 'Khadija', 'Lena', 'Malika', 'Manon', 'Mariam', 'Marie', 'Mary', 'Martha', 'Milagrosa', 'Nadia', 'Nina', 'Olivia', 'Petra', 'Rin', 'Rosalie', 'Sara', 'Shu', 'Sophia', 'Trisha', 'Valentina', 'Victoria', 'Vivien', 'Xia', 'Yan', 'Zhen', 'Zoe'];
    } else {
        given = ['Adam', 'Ahmed', 'Ali', 'An', 'Andrew', 'Antonio', 'Aarav', 'Aziz', 'Bartholomew', 'Ben', 'Bo', 'Brom', 'Bruno', 'Charles', 'Cheng', 'Daniel', 'David', 'Diego', 'Feng', 'Finn', 'Gabriel', 'George', 'Hamza', 'Haruto', 'Hiroto', 'Hugo', 'Jack', 'Jacob', 'James', 'John', 'Juan', 'Judas', 'Leo', 'Logan', 'Luis', 'Luke', 'Magnus', 'Mark', 'Mehmet', 'Mohamed', 'Nicolas', 'Noam', 'Oliver', 'Omar', 'Paul', 'Peng', 'Philip', 'Quentin', 'Rachid', 'Ren', 'Said', 'Santino', 'Simon', 'Stanisław', 'Stefan', 'Thaddaeus', 'Thomas', 'Victor', 'William', 'Wei', 'Wen', 'Yi', 'Youssef'];
    }
    var family = ['Abe', 'Anderson', 'Bautista', 'Bauer', 'Becker', 'Brown', 'Chang', 'Chen', 'Chu', 'Cohen', 'Colombo', 'Cruz', 'Das', 'Das', 'Davies', 'Díaz', 'Dubois', 'Esposito', 'Evans', 'Fernandes', 'Fontana', 'Fujii', 'García', 'Gazi', 'Green', 'Gruber', 'Hall', 'Han', 'Hernández', 'Hoffmann', 'Hon', 'Hong', 'Itō', 'Ivanov', 'Jensen', 'Jones', 'Kask', 'Katz', 'Kelly', 'Khan', 'Kim', 'Klein', 'Kowalski', 'Larsen', 'Lee', 'Li', 'Lin', 'Ma', 'Martin', 'Mirza', 'Moreau', 'Murphy', 'Nakamura', 'Novák', 'Ota', 'Papadopoulos', 'Pérez', 'Petrov', 'Pavlov', 'Popov', 'Quinn', 'Reyes', 'Rizzo', 'Robinson', 'Rodríguez', 'Rossi', 'Saar', 'Santos', 'Satō', 'Schmidt', 'Shin', 'Silva', 'Sokolov', 'Sullivan', 'Sun', 'Suzuki', 'Singh', 'Smith', 'Tamm', 'Tanaka', 'Taylor', 'Varga', 'Wagner', 'Wang', 'Watanabe', 'Weber', 'Wen', 'White', 'Williams', 'Wilson', 'Wood', 'Wu', 'Yamamoto', 'Yamazaki', 'Yang', 'Zhang'];
    return arnd(given) + ' ' + arnd(family);
}

function generateGender() {
    if (roll(1) <= 2) {
        return 'female';
    } else {
        return 'male';
    }
}

function extendedHex(val) {
    var xhex = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'.split('');
    if (val < 34) {
        return xhex[val];
    } else {
        return '?';
    }
} 

//------------------------ Cascade Skills ------------------------//
function cascadeBlade() {
    // Call like cascadeBlade.call(this)
    var blades = ['Dagger', 'Foil', 'Sword', 'Cutlass', 'Broadsword', 'Bayonet', 'Spear', 'Halberd', 'Pike', 'Cudgel'];
    var knownBlades = [];
    if (urlParam('cascade') == 'skip') {
        return 'Blade';
    }
    for (var i = 0, limit = this.skills.length; i < limit; i++) {
        if (blades.indexOf(this.skills[i][0]) > -1) {
            knownBlades.push(this.skills[i][0]);
        }
    }
    if (knownBlades.length > 0) {
        return arnd(knownBlades);
    } else {
        return arnd(blades);
    }
}
function cascadeBow() {
    // Call like cascadeBlade.call(this)
    var bows = ['Sling', 'Short Bow', 'Long Bow', 'Sporting Crossbow', 'Military Crossbow', 'Repeating Crossbow'];
    var knownBows = [];
    if (urlParam('cascade') == 'skip') {
        return 'Blade';
    }
    for (var i = 0, limit = this.skills.length; i < limit; i++) {
        if (bows.indexOf(this.skills[i][0]) > -1) {
            knownBows.push(this.skills[i][0]);
        }
    }
    if (knownBows.length > 0) {
        return arnd(knownBows);
    } else {
        return arnd(bows);
    }
}
function cascadeGun() {
    // Call like cascadeGun.call(this)
    var guns = ['Body Pistol', 'Auto Pistol', 'Revolver', 'Carbine', 'Rifle', 'Auto Rifle', 'Shotgun', 'SMG', 'Laser Carbine', 'Laser Rifle'];
    var knownGuns = [];
    if (urlParam('cascade') == 'skip') {
        return 'Gun';
    }
    for (var i = 0, limit = this.skills.length; i < limit; i++) {
        if (guns.indexOf(this.skills[i][0]) > -1) {
            knownGuns.push(this.skills[i][0]);
        }
    }
    if (knownGuns.length > 0) {
        return arnd(knownGuns);
    } else {
        return arnd(guns);
    }
}
function cascadeVehicle() {
    // Call like cascadeVehicle.call(this)
    var vehicles = ['Prop-Driven Aircraft', 'Jet-Driven Aircraft', 'Helicopter', 'Grav Vehicle', 'Tracked Vehicle', 'Wheeled Vehicle', 'Large Watercraft', 'Small Watercraft', 'Hovercraft', 'Submersible'];
    var knownVehicles = [];
    if (urlParam('cascade') == 'skip') {
        return 'Vehicle';
    }
    for (var i = 0, limit = this.skills.length; i < limit; i++) {
        if (vehicles.indexOf(this.skills[i][0]) > -1) {
            knownVehicles.push(this.skills[i][0]);
        }
    }
    if (knownVehicles.length > 0) {
        return arnd(knownVehicles);
    } else {
        return arnd(vehicles);
    }
}
function cascadeAircraft() {
    // Call like cascadeVehicle.call(this)
    var aircrafts = ['Prop-Driven Aircraft', 'Jet-Driven Aircraft', 'Helicopter', 'Grav Vehicle'];
    var knownAircrafts = [];
    if (urlParam('cascade') == 'skip') {
        return 'Aircraft';
    }
    for (var i = 0, limit = this.skills.length; i < limit; i++) {
        if (aircrafts.indexOf(this.skills[i][0]) > -1) {
            knownAircrafts.push(this.skills[i][0]);
        }
    }
    if (knownAircrafts.length > 0) {
        return arnd(knownAircrafts);
    } else {
        return arnd(aircrafts);
    }
}
function cascadeServiceAircraft() {
    // Call like cascadeVehicle.call(this)
    var aircrafts = ['Prop-Driven Aircraft', 'Jet-Driven Aircraft', 'Helicopter', 'Grav Vehicle'];
    return arnd(aircrafts);
}
function cascadeWatercraft() {
    // Call like cascadeWatercraft.call(this)
    var watercrafts = ['Small Watercraft', 'Hovercraft'];
    var knownWatercrafts = [];
    if (urlParam('cascade') == 'skip') {
        return 'Watercraft';
    }
    for (var i = 0, limit = this.skills.length; i < limit; i++) {
        if (watercrafts.indexOf(this.skills[i][0]) > -1) {
            knownWatercrafts.push(this.skills[i][0]);
        }
    }
    if (knownWatercrafts.length > 0) {
        return arnd(knownWatercrafts);
    } else {
        return arnd(watercrafts);
    }
}

function urlParam(name, w){
    w = w || window;
    var rx = new RegExp('[\&|\?]'+name+'=([^\&\#]+)'),
        val = w.location.search.match(rx);
    return !val ? '':val[1];
}
function urlParams(w){
    w = w || window;
    var rx = new RegExp('[\?]([^\#]+)'),
        val = w.location.search.match(rx);
    return !val ? '':val[1];
}

class travChar {
	constructor () {
		this.method = '';
		this.output = '';
		this.cheat = false;

		this.age = 18;
		this.gender = generateGender();
		this.name = generateName(this.gender);
		this.showHistory = 'simple';
		this.terms = 0;
		this.credits = 0;
		this.history = [];
		this.benefits = [];
		this.ship = false;
		this.TAS = false;
		this.mortgage = 40;
		this.bladeBenefit = '';
		this.gunBenefit = '';
		this.vehicles = 'TTB';
		this.attributes = {
			strength: roll(2),
			dexterity: roll(2),
			endurance: roll(2),
			intelligence: roll(2),
			education: roll(2),
			social: roll(2),
		};
		this.skillPoints = 0;
		this.skills = [];
		this.tables = ['personal development', 'service skills', 'advanced education',
					'advanced education 8+'];
		this.drafted = false;
		this.minTerms = 1;
		this.maxTerms = 99;
		this.service = '';// this.determineService.call(this);
		this.deceased = false;
		this.commissioned = false;
		this.rank = 0;
		this.activeDuty = true;
		this.musteredOut = false;
		this.retired = false;
		this.retirementPay = 0;
		this.musterStrategy = '';
		this.found = false;
		this.numresets = 0;
		this.hunt = urlParam('hunt');
		this.failed = false;
		this.forceTable = false;
		this.forceTableIndex = 1;
		this.string = '';
		this.maxchars = 10000;
		this.musterCashUsed = 0;
		this.musterRolls = 0;

	}
/* constructor (aMethod, aOutput) {
		this.method = aMethod;
		this.output = aOutput;
		this.cheat = false;

		this.age = 18;
		this.gender = generateGender();
		this.name = generateName(this.gender);
		this.showHistory = 'simple';
		this.terms = 0;
		this.credits = 0;
		this.history = [];
		this.benefits = [];
		this.ship = false;
		this.TAS = false;
		this.mortgage = 40;
		this.bladeBenefit = '';
		this.gunBenefit = '';
		this.vehicles = 'TTB';
		this.attributes = {
			strength: roll(2),
			dexterity: roll(2),
			endurance: roll(2),
			intelligence: roll(2),
			education: roll(2),
			social: roll(2),
		};
		this.skillPoints = 0;
		this.skills = [];
		this.tables = ['personal development', 'service skills', 'advanced education',
					'advanced education 8+'];
		this.drafted = false;
		this.minTerms = 1;
		this.maxTerms = 99;
		this.service = this.determineService.call(this);
		this.deceased = false;
		this.commissioned = false;
		this.rank = 0;
		this.activeDuty = true;
		this.musteredOut = false;
		this.retired = false;
		this.retirementPay = 0;
		this.musterStrategy = '';
		this.found = false;
		this.numresets = 0;
		this.hunt = urlParam('hunt');
		this.failed = false;
		this.forceTable = false;
		this.forceTableIndex = 1;
		this.string = '';
		this.maxchars = 10000;
		this.musterCashUsed = 0;
		this.musterRolls = 0;

	} */
	doBladeBenefit() {
		if (this.bladeBenefit == '') {
			this.bladeBenefit = cascadeBlade.call(this);
			this.addBenefit(this.bladeBenefit);
			this.addSkill(this.bladeBenefit, 0);
		} else {
			this.addSkill(this.bladeBenefit);
		}
	}
	doGunBenefit() {
		if (this.gunBenefit == '') {
			this.gunBenefit = cascadeGun.call(this);
			this.addBenefit(this.gunBenefit);
			this.addSkill(this.gunBenefit, 0);
		} else {
			this.addSkill(this.gunBenefit);
		}
	}
	getAttrString() {
		return extendedHex(this.attributes.strength) +
			  extendedHex(this.attributes.dexterity) +
			  extendedHex(this.attributes.endurance) +
			  extendedHex(this.attributes.intelligence) +
			  extendedHex(this.attributes.education) +
			  extendedHex(this.attributes.social);
	};
	checkSkill(skill) {
		for (var i = 0, limit = this.skills.length; i < limit; i++) {
			if (this.skills[i][0] == skill) {
				return i;
			}
		}
		return -1;
	};
	checkSkillLevel(skill, level) {
		i = this.checkSkill(skill);
		if (i < 0) {
			return false;
		}
		return this.skills[i][1] >= level;
	}
	whichSkillTable() {
		var table;
		if (this.forceTable) {
			table = this.forceTableIndex;
		} else if (urlParam('personal') == 'always') {
			table = rndInt(1, 3 + (this.attributes.education >= 8 ? 1 : 0));
		} else {
			table =  rndInt(1, 3) + (this.attributes.education >= 8 ? 1 : 0);
		}
		this.debugHistory('Skill from table ' + table + ' ' +
						  this.tables[table - 1]);
		return table;
	}
	addSkill(skill, skillLevel) {
		var i = this.checkSkill(skill);
		if (! skillLevel) {
			skillLevel = 1;
		}
		if (i >= 0) {
			this.skills[i][1] += skillLevel;
			this.verboseHistory('Improved ' + skill + '-' + this.skills[i][1]);
		} else {
			this.skills.push([skill, skillLevel]);
			this.verboseHistory('Learned ' + skill + '-' + skillLevel);
		}
	};
	improveAttribute(attrib, delta) {
		if (! delta) {
			delta = 1;
		}
		this.attributes[attrib] += delta;
		if (this.attributes[attrib] < 1 && attrib == 'social') {
			// Don't let other social reduction take below 1
			this.verboseHistory('Decreased ' + attrib +
							 ' below 1, keeping it at 1');
			this.attributes[attrib] = 1;
		} else {
			if (this.attributes[attrib] < 0) {
				// Don't let reduction take below 0.
				this.attributes[attrib] = 0;
			}
			this.verboseHistory((delta > 0 ? 'Increased ' : 'Decreased ') +
						 attrib + ' by ' + delta + ' to ' +
						 extendedHex(this.attributes[attrib]));
		}
	}
	addBenefit(benefit) {
		this.benefits.push(benefit);
		this.verboseHistory(benefit);
	}
	verboseHistory(text) {
		if (this.showHistory == 'verbose' || this.showHistory == 'debug') {
		   this.history.push(text);
		}
	}
	debugHistory(text) {
		if (this.showHistory == 'debug') {
		   this.history.push(text);
		}
	}
	determineService() {
		if (urlParam('history') == 'verbose') {
			this.showHistory = 'verbose';
		} else if (urlParam('history') == 'debug') {
			this.showHistory = 'debug';
		} else if (urlParam('history') == 'none') {
			this.showHistory = 'none';
		}
		if (document.getElementById("verbose").checked){
			this.showHistory = 'verbose';
		} else {
			this.showHistory = '';
		}
		if (urlParam('vehicles') != '') {
			this.vehicles = urlParam('vehicles');
		}
		if (urlParam('minterms') != '') {
			this.minTerms = + urlParam('minterms');
			this.debugHistory('Min terms ' + this.minTerms);
		}
		if (urlParam('maxterms') != '') {
			this.maxTerms = + urlParam('maxterms');
			this.debugHistory('Max terms ' + this.maxTerms);
		}
		this.verboseHistory('Rolled attributes: ' + this.getAttrString());
		// In which service should we try to enlist?
		var preferredService;
		var preferredServiceScore;
		var thisService;
		var thisServiceScore;
		var preferredServiceDM;
		var minscore = +urlParam('minscore');
		if (minscore == 0) {
			minscore = 1;
		}
		if (urlParam('service') !== '') {
			// preferred service is given in the URL
			preferredService = urlParam('service');
		} else {
			// Initially pick a random service
			preferredService = arnd(s.services);
		}

		// Compute the initial service pick's DM, if it's less than minscore,
		// bump it to minscore to favor the chosen service.
		preferredServiceScore = s[preferredService].enlistmentDM(this.attributes);
		if (preferredServiceScore < minscore) {
			preferredServiceScore = minscore;
		}

		this.debugHistory('Starting with ' + s[preferredService].serviceName +
					   ' score ' + preferredServiceScore);
		for (var i = 0, limit = s.services.length; i < limit; i++) {
			thisService = s.services[i];
			thisServiceScore = s[thisService].enlistmentDM(this.attributes);
			if (thisServiceScore > preferredServiceScore) {
				this.debugHistory('Switching to ' +
							   s[thisService].serviceName + ' because score ' +
							   thisServiceScore + ' > ' + preferredServiceScore);
				preferredService = thisService;
				preferredServiceScore = thisServiceScore;
			} else if (thisServiceScore == preferredServiceScore) {
				if (roll(2) > 7) {
					this.debugHistory('Switching to ' +
								   s[thisService].serviceName + ' because score ' +
								   thisServiceScore + ' == ' +
								   preferredServiceScore);
					preferredService = thisService;
					preferredServiceScore = thisServiceScore;
				}
			}
		}
		// Now we need to make sure we use the correct service DM
		preferredServiceDM = s[preferredService].enlistmentDM(this.attributes);
		// Attempt to enlist
		var serviceSkills = [];
		var en = roll(2);
		if (minscore == 9999) {
			this.cheat = true;
			this.history.push('Automatic enlistment in ' +
				s[preferredService].serviceName);
			serviceSkills = s[preferredService].getServiceSkills();
			for (var i = 0, limit = serviceSkills.length; i < limit; i++) {
				this.addSkill(serviceSkills[i]);
			}
			return preferredService;
		}
		if (this.method != '' && this.method != 'random') {
			preferredService = this.method;
			this.history.push('Automatic Enlistment accepted.');
			serviceSkills = s[preferredService].getServiceSkills();
			for (var i = 0, limit = serviceSkills.length; i < limit; i++) {
				this.addSkill(serviceSkills[i]);
			}
			return preferredService;
		} else {
			if (this.attributes['social'] >= 10 && urlParam('service') == '') {
				var noble_roll = roll(1);
				if (noble_roll <= 2) {
					return 'nobles';
				}
			}
		}
		this.history.push('Attempted to enlist in ' + s[preferredService].serviceName + '.');
		this.verboseHistory('Enlistment roll ' + en + ' + ' + preferredServiceDM + ' vs ' + s[preferredService].enlistmentThrow);
		if ((en + preferredServiceDM) >= s[preferredService].enlistmentThrow) {
			this.history.push('Enlistment accepted.');
			serviceSkills = s[preferredService].getServiceSkills();
			for (var i = 0, limit = serviceSkills.length; i < limit; i++) {
				this.addSkill(serviceSkills[i]);
			}
			return preferredService;
		} else {
			var draftService;
			this.drafted = true;
			this.history.push('Enlistment denied.');
			if (minscore == 8888) {
				this.cheat = true;
				draftService = preferredService;
			} else {
				draftService = s.draft();
			}
			this.history.push('Drafted into ' + draftService + '.');
			serviceSkills = s[draftService].getServiceSkills();
			for (var i = 0, limit = serviceSkills.length; i < limit; i++) {
				this.addSkill(serviceSkills[i]);
			}
			return draftService;
		}
	};

	doEnlistment() {
		// In which service should we try to enlist?
		var preferredService;
		var preferredServiceScore;
		var thisService;
		var thisServiceScore;
		var preferredServiceDM;
		var minscore = +urlParam('minscore');
		if (document.getElementById("verbose").checked){
			this.showHistory = 'verbose';
		} else {
			this.showHistory = '';
		}
		
		if (minscore == 0) {
			minscore = 1;
		}
		if (urlParam('service') !== '') {
			// preferred service is given in the URL
			preferredService = urlParam('service');
		} else {
			// Initially pick a random service
			preferredService = arnd(s.services);
		}
		// Compute the initial service pick's DM, if it's less than minscore,
		// bump it to minscore to favor the chosen service.
		preferredServiceScore = s[preferredService].enlistmentDM(this.attributes);
		if (preferredServiceScore < minscore) {
			preferredServiceScore = minscore;
		}

		this.debugHistory('Starting with ' + s[preferredService].serviceName +
					   ' score ' + preferredServiceScore);
		for (var i = 0, limit = s.services.length; i < limit; i++) {
			thisService = s.services[i];
			thisServiceScore = s[thisService].enlistmentDM(this.attributes);
			if (thisServiceScore > preferredServiceScore) {
				this.debugHistory('Switching to ' +
							   s[thisService].serviceName + ' because score ' +
							   thisServiceScore + ' > ' + preferredServiceScore);
				preferredService = thisService;
				preferredServiceScore = thisServiceScore;
			} else if (thisServiceScore == preferredServiceScore) {
				if (roll(2) > 7) {
					this.debugHistory('Switching to ' +
								   s[thisService].serviceName + ' because score ' +
								   thisServiceScore + ' == ' +
								   preferredServiceScore);
					preferredService = thisService;
					preferredServiceScore = thisServiceScore;
				}
			}
		}
		// Now we need to make sure we use the correct service DM
		// Attempt to enlist
		var serviceSkills = [];
		var en = roll(2);
		if (this.method != '' && this.method != 'random') {
			preferredService = this.method;
		} else {
			if (this.attributes['social'] >= 10 && urlParam('service') == '') {
				var noble_roll = roll(1);
				if (noble_roll <= 2) {
					return 'nobles';
				}
			}
		}
		preferredServiceDM = s[preferredService].enlistmentDM(this.attributes);
		this.history.push('Attempted to enlist in ' + s[preferredService].serviceName + '.');
		this.verboseHistory('Enlistment roll ' + en + ' + ' + preferredServiceDM + ' vs ' + s[preferredService].enlistmentThrow);
		if ((en + preferredServiceDM) >= s[preferredService].enlistmentThrow) {
			this.history.push('Enlistment accepted.');
			serviceSkills = s[preferredService].getServiceSkills();
			for (var i = 0, limit = serviceSkills.length; i < limit; i++) {
				this.addSkill(serviceSkills[i]);
			}
			return preferredService;
		} else {
			var draftService;
			this.drafted = true;
			this.history.push('Enlistment denied.');
			if (minscore == 8888) {
				this.cheat = true;
				draftService = preferredService;
			} else {
				draftService = s.draft();
			}
			this.history.push('Drafted into ' + draftService + '.');
			serviceSkills = s[draftService].getServiceSkills();
			for (var i = 0, limit = serviceSkills.length; i < limit; i++) {
				this.addSkill(serviceSkills[i]);
			}
			return draftService;
		}

	}

	doServiceTerm() {
		this.terms += 1;
		this.age += 4;
		this.verboseHistory('--------------------------------------------');
		this.verboseHistory('Term ' +
			this.terms + ' age ' + this.age);
		if (this.service == 'scouts') {
			this.skillPoints += 2;
		} else if (this.service == 'belters') {
			this.skillPoints += 2;
		} else if (this.service == 'doctors') {
			this.skillPoints += 2;
		} else if (this.service == 'rogues') {
			this.skillPoints += 2;
		} else if (this.service == 'scientists') {
			this.skillPoints += 2;
		} else if (this.service == 'hunters') {
			this.skillPoints += 2;
		} else if (this.terms == 1) {
			this.skillPoints += 2;
		} else {
			this.skillPoints += 1;
		}
		// Check commission:
		if (this.drafted && this.terms == 1) {
			this.verboseHistory('Skipping commision because of draft.');
		} else if (! this.commissioned) {
			if (s[this.service].checkCommission.call(this)) {
				this.commissioned = true;
				this.rank += 1;
				this.skillPoints += 1;
				s[this.service].doPromotion.call(this);
				this.history.push('Commissioned during ' +
					intToOrdinal(this.terms) + ' term of service as ' +
					s[this.service].ranks[this.rank] + '.');
			}
		}
		// Try for promotion:
		if (this.commissioned && (this.rank < 6)) {
			if (s[this.service].checkPromotion.call(this)) {
				this.rank += 1;
				this.skillPoints += 1;
				s[this.service].doPromotion.call(this);
				this.history.push('Promoted to ' + s[this.service].ranks[this.rank] + '.');
			}
		}
		for (var i = 0, limit = this.skillPoints; i < limit; i++) {
			s[this.service].acquireSkill.call(this);
			this.skillPoints -= 1;
		}
		// Check survival:
		if (! s[this.service].checkSurvival.call(this)) {
			this.history.push('Death in service.');
			this.deceased = true;
			this.activeDuty = false;
		}
	};

	doServiceTermStep() {
		this.terms += 1;
		this.age += 4;
		this.verboseHistory('--------------------------------------------');
		this.verboseHistory('Term ' +
			this.terms + ' age ' + this.age);
		if (this.service == 'scouts') {
			this.skillPoints += 2;
		} else if (this.service == 'belters') {
			this.skillPoints += 2;
		} else if (this.service == 'doctors') {
			this.skillPoints += 2;
		} else if (this.service == 'rogues') {
			this.skillPoints += 2;
		} else if (this.service == 'scientists') {
			this.skillPoints += 2;
		} else if (this.service == 'hunters') {
			this.skillPoints += 2;
		} else if (this.terms == 1) {
			this.skillPoints += 2;
		} else {
			this.skillPoints += 1;
		}
		// Check commission:
		if (this.drafted && this.terms == 1) {
			this.verboseHistory('Skipping commision because of draft.');
		} else if (! this.commissioned) {
			if (s[this.service].checkCommission.call(this)) {
				this.commissioned = true;
				this.rank += 1;
				this.skillPoints += 1;
				s[this.service].doPromotion.call(this);
				this.history.push('Commissioned during ' +
					intToOrdinal(this.terms) + ' term of service as ' +
					s[this.service].ranks[this.rank] + '.');
			}
		}
		// Try for promotion:
		if (this.commissioned && (this.rank < 6)) {
			if (s[this.service].checkPromotion.call(this)) {
				this.rank += 1;
				this.skillPoints += 1;
				s[this.service].doPromotion.call(this);
				this.history.push('Promoted to ' + s[this.service].ranks[this.rank] + '.');
			}
		}
		/*for (var i = 0, limit = this.skillPoints; i < limit; i++) {
			s[this.service].acquireSkill.call(this);
			this.skillPoints -= 1;
		}*/
		// Check survival:
		if (! s[this.service].checkSurvival.call(this)) {
			this.history.push('Death in service.');
			this.deceased = true;
			this.activeDuty = false;
		}
	};

	acquireTermSkill() {
		s[this.service].acquireSkill.call(this);
		this.skillPoints -= 1;
	}
	
	musterOut() {
		// What cash and non-cash benefits do we get when mustering out?
		var cashDM = 0;
		var benefitsDM = 0;
		var musterRolls = this.terms;
		var maxCash = 3;
		var cashUsed = 0;
		var looking = false;
		var found = false;
		this.musterStrategy = urlParam('muster');
		if (urlParam('maxcash') !== '') {
			maxCash = urlParam('maxcash');
			if (maxCash > 3) {
				this.cheat |= true;
			}
		}
		this.verboseHistory('--------------------------------------------');
		this.verboseHistory('Mustered Out');
		if ((this.rank == 1) || (this.rank == 2)) {
			musterRolls += 1;
		} else if ((this.rank == 3) || (this.rank == 4)) {
			musterRolls += 2;
		} else if (this.rank >= 5) {
			benefitsDM += 1;
			musterRolls += 3;
		}
		if (this.checkSkill('Gambling') >= 0) {
			cashDM += 1;
		}
		if (this.musterStrategy != '') {
			looking = s[this.service].canMuster(this.musterStrategy) ||
					  this.musterStrategy == 'split';
		}
		for (var i = 1, limit = musterRolls; i <= limit; i++) {
			if (cashUsed < maxCash && (!looking || this.found || found ||
				(this.musterStrategy == 'split' && (i % 2) == 1))) {
				var cash = s[this.service].musterCash[roll(1) + cashDM]
				this.credits += cash;
				this.verboseHistory(numCommaSep(cash) + ' credits');
				cashUsed += 1;
			} else {
				s[this.service].musterBenefits.call(this, benefitsDM);
				if (this.hunt == 'special') {
					this.found = this.ship | this.TAS;
				} else if (this.hunt == 'ship') {
					this.found = this.ship;
				} else if (this.hunt == 'TAS') {
					this.found = this.TAS;
				}
				if (this.musterStrategy == 'special') {
					found = this.ship | this.TAS;
				} else if (this.musterStrategy == 'ship') {
					found = this.ship;
				} else if (this.musterStrategy == 'TAS') {
					found = this.TAS;
				}
			}
		}
		// Figure annual retirement pay:
		if (this.terms >= 5 && this.service !== 'scouts' && this.service !== 'other') {
			switch(this.terms) {
				case 5:
					this.retirementPay = 4000;
					break;
				case 6:
					this.retirementPay = 6000;
					break;
				case 7:
					this.retirementPay = 8000;
					break;
				case 8:
					this.retirementPay = 10000;
					break;
				case 9:
					this.retirementPay = 12000;
					break;
				default:
					this.retirementPay = ((this.terms - 9) * 2000) + 12000;
			}
			this.benefits.push(numCommaSep(this.retirementPay) + '/yr Retirement Pay');
		}
	};
	musterOutRolls() {
		var musterRolls = this.terms;
		if ((this.rank == 1) || (this.rank == 2)) {
			musterRolls += 1;
		} else if ((this.rank == 3) || (this.rank == 4)) {
			musterRolls += 2;
		} else if (this.rank >= 5) {
			musterRolls += 3;
		}
		return musterRolls;
	}
	musterOutCash(cashDM) {
		var cash = s[this.service].musterCash[roll(1) + cashDM]
		this.credits += cash;
		this.verboseHistory(numCommaSep(cash) + ' credits');
	};
	
	musterOutBenefit(benefitsDM) {
		s[this.service].musterBenefits.call(this, benefitsDM);
	};

	musterOutPay() {
		// Figure annual retirement pay:
		if (this.terms >= 5 && this.service !== 'scouts' && this.service !== 'other') {
			switch(this.terms) {
				case 5:
					this.retirementPay = 4000;
					break;
				case 6:
					this.retirementPay = 6000;
					break;
				case 7:
					this.retirementPay = 8000;
					break;
				case 8:
					this.retirementPay = 10000;
					break;
				case 9:
					this.retirementPay = 12000;
					break;
				default:
					this.retirementPay = ((this.terms - 9) * 2000) + 12000;
			}
			this.benefits.push(numCommaSep(this.retirementPay) + '/yr Retirement Pay');
		}
	};
	doReenlistment() {
		var reenlistRoll = roll(2);
		this.verboseHistory('Reenlistment roll ' + reenlistRoll + ' vs ' +
					   s[this.service].reenlistThrow);
		if (this.terms == this.maxTerms) {
			this.history.push('Reached selected maximum number of terms, skipping re-enlistment');
			this.activeDuty = false;
		} else if (reenlistRoll == 12) {
			this.history.push('Mandatory reenlistment for ' +
				intToOrdinal(this.terms + 1) + ' term.');
		} else if (this.terms >= 7) {
			this.activeDuty = false;
			this.history.push('Mandatory retirement after ' +
				intToOrdinal(this.terms) + ' term.');
		} else if (reenlistRoll < s[this.service].reenlistThrow) {
			this.activeDuty = false;
			this.history.push('Denied reenlistment after ' +
				intToOrdinal(this.terms) + ' term.');
		} else if (this.terms >= this.minTerms && roll(2) >= 10 &&
				   (this.hunt !== 'skill' || this.found)) {
			if (this.terms < 5) {
				this.activeDuty = false;
				this.history.push('Chose not to reenlist after ' +
					intToOrdinal(this.terms) + ' term.');
			} else {
				this.activeDuty = false;
				this.retired = true;
				this.history.push('Retired after ' +
					intToOrdinal(this.terms) + ' term.');
			}
		} else {
			this.history.push('Voluntarily reenlisted for ' +
						   intToOrdinal(this.terms + 1) + ' term.');
		}
	};
	doReenlistmentStep() {
		var reenlistRoll = roll(2);
		this.verboseHistory('Reenlistment roll ' + reenlistRoll + ' vs ' +
					   s[this.service].reenlistThrow);
		if (reenlistRoll == 12) {
			this.history.push('Mandatory reenlistment for ' +
				intToOrdinal(this.terms + 1) + ' term.');
		} else if (this.terms >= 7) {
			this.activeDuty = false;
			this.history.push('Mandatory retirement after ' +
				intToOrdinal(this.terms) + ' term.');
		} else if (reenlistRoll < s[this.service].reenlistThrow) {
			this.activeDuty = false;
			this.history.push('Denied reenlistment after ' +
				intToOrdinal(this.terms) + ' term.');
		} else {
			this.history.push('Voluntarily reenlisted for ' +
						   intToOrdinal(this.terms + 1) + ' term.');
		}
	};
	ageAttribute(attrib, req, reduction) {
		var agingRoll = roll(2);
		this.verboseHistory('Aging ' + attrib + ' throw ' + agingRoll + ' vs ' + req);
		if (agingRoll < req) {
			this.improveAttribute(attrib, reduction);
		}
	}
	doAging() {
		// Age-related attribute loss?
		if (this.age < 34) {
			return;
		} else if (this.age <= 46) {
			this.ageAttribute.call(this,'strength', 8, -1);
			this.ageAttribute.call(this,'dexterity', 7, -1);
			this.ageAttribute.call(this,'endurance', 8, -1);
		} else if (this.age <= 62) {
			this.ageAttribute.call(this,'strength', 9, -1);
			this.ageAttribute.call(this,'dexterity', 8, -1);
			this.ageAttribute.call(this,'endurance', 9, -1);
		} else {
		   this.ageAttribute.call(this,'strength', 9, -2);
		   this.ageAttribute.call(this,'dexterity', 9, -2);
		   this.ageAttribute.call(this,'endurance', 9, -2);
		   this.ageAttribute.call(this,'intelligence', 9, -1);
		}
		// Aging crisis?
		for (var a in this.attributes) {
			if (this.attributes[a] < 1) {
				var cr = roll(2);
				this.verboseHistory('Aging crisis due to ' + a +
								 ' dropping below 1 roll ' + cr + ' vs 8');
				if (cr < 8) {
					this.history.push("Died of illness.");
					this.deceased = true;
					this.activeDuty = false;
				} else {
					this.attributes[a] = 1;
				}
			}
		}
	};
	getNobleTitle() {
		switch (this.attributes.social) {
			case 11:
				if (this.gender == 'female') {
					return 'Dame';
				} else {
					return 'Sir';
				}
				break;
			case 12:
				if (this.gender == 'female') {
					return 'Baroness';
				} else {
					return 'Baron';
				}
				break;
			case 13:
				if (this.gender == 'female') {
					return 'Marchioness';
				} else {
					return 'Marquis';
				}
				break;
			case 14:
				if (this.gender == 'female') {
					return 'Countess';
				} else {
					return 'Count';
				}
				break;
			case 15:
				if (this.gender == 'female') {
					return 'Duchess';
				} else {
					return 'Duke';
				}
				break;
			default:
				return '';
		}
	};
	toStringFail () {
		return (function() {
				return 'Failed to generate after ' + this.maxchars + ' attempts\n';
			}).call(this);
	};
	toString () {
		return (function() {
				var parms = urlParams();
				if (this.cheat || this.showHistory == 'debug') {
					return 'URL Parms: ' + parms + '\n\n';
				} else {
					return '';
				}
			}).call(this) +
			(function() {
				if (this.deceased) {
					return '† ';
				} else {
					return '';
				}
			}).call(this) +
			(function () {
				if (this.service == 'other') { return ''; }
				return s[this.service].memberName + ' ';
			}).call(this) +
			(function () {
				if (s[this.service].ranks[this.rank] !== '') {
					return s[this.service].ranks[this.rank] + ' ';
				} else {
					return '';
				}
			}).call(this) +
			(function () {
				if (this.attributes.social > 10) {
					return this.getNobleTitle.call(this) + ' ';
				} else {
					return '';
				}
			}).call(this) +
			this.name +
			'    ' + this.getAttrString() + '    Age ' + this.age + "\n" +
			(function () {
				if (this.terms == 1) {
					return this.terms + ' term';
				} else {
					return this.terms + ' terms';
				}
			}).call(this) +
			(function () {
				if (! this.deceased) {
					return "                        Cr" + numCommaSep(this.credits);
				} else {
					return '';
				}
			}).call(this) + "\n" +
			(function () {
				if ((this.skills.length < 1) || (this.deceased)) { return ''; }
				var skills = [];
				for (var i = 0, limit = this.skills.length; i < limit; i++) {
					skills.push(this.skills[i][0] + '-' + this.skills[i][1]);
				}
				skills.sort();
				var skillString = "\nSkills: ";
				for (var i = 0, limit = skills.length; i < limit; i++) {
					skillString += skills[i];
					if (i !== limit - 1) {
						skillString += ', ';
					}
				}
				return skillString + "\n";
			}).call(this) +
			(function () {
				if (this.benefits.length > 0) {
					this.benefits.sort();
					var benefits = "\nBenefits: ";
					for (var i = 0, limit = this.benefits.length; i < limit; i++) {
						benefits += this.benefits[i];
						if (this.benefits[i] == 'Free Trader') {
							if (this.mortgage == 0) {
								benefits += ' (paid off - 40 years old)';
							} else if (this.mortgage == 40) {
								benefits += ' (new with a 40 year mortgage)';
							} else {
								benefits += ' (' + (40 - this.mortgage) +
											' years old, ' + this.mortgage +
											' years mortgage remaining)';
							}
						}
						if (i < limit - 1) {
							benefits += ', ';
						} else {
							benefits += "\n";
						}
					}
					return benefits;
				} else { return ''; }
			}).call(this) +
			(function () {
				if (this.showHistory == 'none') {
					return "";
				}
				var history = "Service History:\n";
				for (var i = 0, limit = this.history.length; i < limit; i++) {
					history = history + this.history[i] + "\n";
				}
				return "\n" + history;
			}).call(this)
		;
	};
	reset() {
		this.numresets += 1;
		this.history = [];
		if (this.ship) {
			this.ships2 += 1;
		}
		this.history.push('Number of resets ' + this.numresets);
		this.age = 14;
		this.gender = generateGender();
		this.name = generateName(this.gender);
		this.terms = 0;
		this.credits = 0;
		this.benefits = [];
		this.ship = false;
		this.TAS = false;
		this.mortgage = 40;
		this.bladeBenefit = '';
		this.gunBenefit = '';
		this.attributes.strength = roll(2);
		this.attributes.dexterity = roll(2);
		this.attributes.endurance = roll(2);
		this.attributes.intelligence = roll(2);
		this.attributes.education = roll(2);
		this.attributes.social = roll(2);
		this.attributes.terms = 0;
		this.skillPoints = 0;
		this.skills = [];
		this.drafted = false;
		this.service = this.determineService.call(this);
		this.deceased = false;
		this.commissioned = false;
		this.rank = 0;
		this.activeDuty = true;
		this.retired = false;
		this.retirementPay = 0;
	}

}

function travellerCharacter(method, output) {
// method is random or a career name
// output is 'text', 'html', or 'JSON'.

	var t = new travChar();
	t.age = 18;
	t.method = method;
	t.output = output;
	t.service = t.determineService.call(t);

	if (urlParam('maxchars') != '') {
		t.maxchars = +urlParam('maxchars');
	}

	while (t.activeDuty && (! t.deceased)) {
		if (t.service == 'nobles') {
			if (t.attributes['social'] < 10) {
				t.attributes['social'] = 10;
			}
			if (t.attributes['social'] == 11) {
				t.rank = 1;
			}
			if (t.attributes['social'] == 12) {
				t.rank = 2;
			}
		}
		t.doServiceTerm.call(t);
		if (! t.deceased) {
			t.doAging.call(t);
			if (t.hunt == 'skill') {
				var level = 1;
				var skill = urlParam('skill');
				if (urlParam('level') !== '') {
				   level = urlParam('level');
				}
				t.found = t.checkSkillLevel(skill, level); 
				t.debugHistory('Hunting for ' + skill + '-' + level +
							   (t.found ? '' : ' not') + ' found');
			}
			t.doReenlistment.call(t);
		} else {
			t.found = false;
			if (t.minTerms > 1) {
				// don't keep this one if looking for min terms
				t.terms = 0;
			}
		}
		if (!t.activeDuty && !t.deceased) {
			t.musterOut.call(t);
		}
		if (!t.activeDuty) {
			if (t.numresets >= t.maxchars) {
				t.failed = true;
				break;
			}
			if (t.terms < t.minTerms || urlParam('hunt') !== '' && !t.found) {
				t.verboseHistory('Resetting');
				t.reset.call(t);
				t.cheat = true;
			}
		}
	}

	if (!t.failed) {
		console.log(t.toString());
		return t.toString();
	} else {
		console.log(t.toStringFail());
		return t.toStringFail();
	}

} // End wrapper function travellerCharacterGenerator()

function travellerCharacterStart(method, output) {
	curChar = new travChar();
	curChar.method = method;
	curChar.output = output;
	curChar.age = 18;
	curChar.service = 'other';
	console.log(curChar.toString());
	showSection('travgencareer');
	return curChar.toString();
}

function travellerCharacterEnlist(method, output) {
	if (curChar.activeDuty && (! curChar.deceased)) {
		curChar.method = method;
		DoCharacterEnlist();
	}
	if (!curChar.failed) {
		console.log(curChar.toString());
		return curChar.toString();
	} else {
		console.log(curChar.toStringFail());
		return curChar.toStringFail();
	}
}

function travellerCharacterTerm(method, output) {
	if (curChar.activeDuty && (! curChar.deceased)) {
		DoCharacterTerm();
	}

	if (!curChar.failed) {
		console.log(curChar.toString());
		return curChar.toString();
	} else {
		console.log(curChar.toStringFail());
		return curChar.toStringFail();
	}

}

function DoCharacterEnlist() {
	
	curChar.service = curChar.doEnlistment();
	console.log(curChar.toString());
	showSection('travgenterm');
}

function DoCharacterTerm() {
	if (curChar.service == 'nobles') {
		if (curChar.attributes['social'] < 10) {
			curChar.attributes['social'] = 10;
		}
		if (curChar.attributes['social'] == 11) {
			curChar.rank = 1;
		}
		if (curChar.attributes['social'] == 12) {
			curChar.rank = 2;
		}
	}
	if (curChar.terms == 0) {
		curChar.age = 14;
	}
	curChar.doServiceTermStep.call(curChar);
	if (! curChar.deceased) {
		curChar.doAging.call(curChar);
		if (curChar.skillPoints > 0) {
			if (curChar.attributes.education >= 8) {
				showSection('travgenskill_adv');
				const skillPicksElementAdv = document.getElementById('skillPicksAdv');
				skillPicksElementAdv.textContent = curChar.skillPoints; // Update the display
			}
			else {
				showSection('travgenskill_basic');
				const skillPicksElementBasic = document.getElementById('skillPicksBasic');
				skillPicksElementBasic.textContent = curChar.skillPoints; // Update the display
			}

		}
	}
}

function travellerMusterOut() {
	curChar.activeDuty = false;
	if (!curChar.activeDuty && !curChar.deceased && !curChar.musteredOut) {
		var reenlistRoll = roll(2);
		if (reenlistRoll == 12) {
			this.history.push('Mandatory reenlistment for ' +
				intToOrdinal(this.terms + 1) + ' term.');
			DoCharacterTerm();
		} else {
			//curChar.musterOut.call(curChar);
			curChar.musteredOut = true;
			showSection('travgenMusterOut');
			setupMusterRolls();
			showMusterRolls();
		}
	}
/*	if (!curChar.failed) {
		console.log(curChar.toString());
		return curChar.toString();
	} else {
		console.log(curChar.toStringFail());
		return curChar.toStringFail();
	}
*/
}

function setupMusterRolls() {
	curChar.musterRolls = curChar.musterOutRolls();
}

function showMusterRolls() {
	const musterRolls = document.getElementById('musterRolls');
	const musterRollsNoCash = document.getElementById('musterRollsNoCash');
	musterRolls.textContent = curChar.musterRolls; // Update the display
	musterRollsNoCash.textContent = curChar.musterRolls; // Update the display
}

function travellerCharacterSkillBasic(skill_group) {
	travellerCharacterSkill(skill_group);
	const skillPicksElement = document.getElementById('skillPicksBasic');
	skillPicksElement.textContent = curChar.skillPoints; // Update the display

}

function travellerCharacterSkillAdv(skill_group) {
	travellerCharacterSkill(skill_group);
	const skillPicksElement = document.getElementById('skillPicksAdv');
	skillPicksElement.textContent = curChar.skillPoints; // Update the display
}

function travellerCharacterSkill(skill_group) {
	if (!curChar.failed && curChar.skillPoints > 0) {
		if (skill_group == 0) {
			curChar.forceTable = false;
		} else {
			curChar.forceTable = true;
			curChar.forceTableIndex = parseInt(skill_group);
		}
		s[curChar.service].acquireSkill.call(curChar);
		curChar.skillPoints -= 1;
		if (curChar.skillPoints == 0) {
			if (! curChar.deceased) {
				curChar.doReenlistmentStep.call(curChar);
			} else {
				curChar.found = false;
			}
			if (!curChar.activeDuty && !curChar.deceased) {
				curChar.musteredOut = true;
//				curChar.musterOut.call(curChar);
				showSection('travgenMusterOut');
				setupMusterRolls();
				showMusterRolls();

			} else {
				showSection('travgenterm');
			}
		}
	}
	
}
function travellerMusterRolls(method) {
	var selection = parseInt(method);
	var benefitsDM = 0;
	var cashDM = 0;
	if (!curChar.failed) {
		if (curChar.checkSkill('Gambling') >= 0) {
			cashDM += 1;
		}
		if (curChar.rank >= 5) {
			benefitsDM += 1;
		}
		if (selection == 0) {
			curChar.musterCashUsed += 1;
			curChar.musterOutCash(cashDM);
			if (curChar.musterCashUsed == 3) {
				showSection('travgenMusterOutNoCash');
			}
		} else {
			curChar.musterOutBenefit(benefitsDM);
		}
	}
	curChar.musterRolls -= 1;
	showMusterRolls();
	if (curChar.musterRolls == 0) {
		curChar.history.push('======= End Generation =======');
		showSection('travgencareer');
	}
}
function travellerCharacterDisplay() {
	if (!curChar.failed) {
		console.log(curChar.toString());
		return curChar.toString();
	} else {
		console.log(curChar.toStringFail());
		return curChar.toStringFail();
	}
}

function showDiv(className) {
    const div = document.querySelector(`.${className}`);
    div.classList.remove('hidden'); // Remove the "hidden" class to show the div
}

function hideDiv(className) {
    const div = document.querySelector(`.${className}`);
    div.classList.add('hidden'); // Add the "hidden" class to hide the div
}

function showSection(classname) {
	hideDiv('travgencareer');
	hideDiv('travgenterm');
	hideDiv('travgenskill_basic');
	hideDiv('travgenskill_adv');
	hideDiv('travgenMusterOut');
	hideDiv('travgenMusterOutNoCash');
	hideDiv('travgenEndGen');
	showDiv(classname);

}