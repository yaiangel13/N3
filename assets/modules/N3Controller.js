let N3 = {
    //gloabls
    gPractice: gPRACTICE_MODULE,
    gMenu: gMENU_MODULE,
    gSpotify: gSPOTIFY_MODULE,
    gNolja_nugget: gNOLJA_NUGGET,

    //functions
    loader: function () {
        //set proyect version & water mark on notes
        $v().getProjectBuildVersion().addWatermark();
        //load menu
        this.gMenu.loadLevelEvents().setOnChangeIssueSelector();
        //set modal triggers
        this.gSpotify.addEventModalWindow();
        this.gNolja_nugget.addEventModalWindow();
        //show N3 helper for welcome
        $v('#support').triggerEvent('click');
    }
}

window.onload = N3.loader();
