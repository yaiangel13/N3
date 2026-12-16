//N3 CONTROLLER & PROTOTYPE DEFINITIONS
//N3 CONTROLLER
let N3 = {
    //GLOBALS
    gPractice: gPRACTICE_MODULE,
    gMenu: gMENU_MODULE,
    gSpotify: gSPOTIFY_MODULE,
    gNolja_nugget: gNOLJA_NUGGET,

    //FUNCTIONS
    loader: function () {
        //set proyect version & water mark on notes
        $v().getProjectBuildVersion().addWatermark();
        //load menu
        this.gMenu.loadLevelEvents().setOnChangeIssueSelector();
        //set modal triggers
        this.gSpotify.addEventModalWindow();
        this.gNolja_nugget.addEventModalWindow();
        //set practice events
        this.gPractice.setReviewBtnEvent();
        //show N3 helper for welcome
        $v('#support').triggerEvent('click');
    }
}

//PROTOTYPE DEFINITIONS
Array.prototype.shuffle = function () {
    //Fisher–Yates shuffle algorithm
    var vCurrentIdx = this.length;
    while (vCurrentIdx != 0) {
        //pick one remaining element
        var vRandomIdx = Math.floor(Math.random() * vCurrentIdx);
        vCurrentIdx--;
        //swap positions with current element
        [this[vCurrentIdx], this[vRandomIdx]] = [this[vRandomIdx], this[vCurrentIdx]];
    }
    return this;
};

Number.prototype.zeros = function () {
	return ("00" + this).slice(-2);
};

window.onload = N3.loader();
