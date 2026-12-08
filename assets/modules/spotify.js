let gSPOTIFY_MODULE = {
    //constants
    cMODAL_WINDOW: '#spotify_wrapper',
    cMODAL_TRIGGER: '#music',
    
    //globals
    gIS_LOADED: false,
    
    //functions
    addEventModalWindow: function () {
        $v(this.cMODAL_TRIGGER).addEvent('click', (pEvent) => {
            $v('#settings .selected').clearModals(this.cMODAL_TRIGGER, this.cMODAL_WINDOW);
            $v(this.cMODAL_WINDOW).toggleVisibility();
            $v(this.cMODAL_TRIGGER).toggleSelected();
        
            //prevent spotify instantiation unless the user calls for it
            if (!this.gIS_LOADED) {
                window.onSpotifyIframeApiReady = IFrameAPI => {
                    let element = $v('#spotify').nodes[0];
                    let options = {
                        width: '100%',
                        height: '160',
                        uri: 'spotify:playlist:73xRrTos9HoxNvDIIZh2Un'
                    };
                    let callback = EmbedController => {};
                    IFrameAPI.createController(element, options, callback);
                };
                this.gIS_LOADED = true;
            }
        })
    }
}
