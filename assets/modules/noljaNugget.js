let gNOLJA_NUGGET = {
    //CONSTANTS
    cMODAL_WINDOW: '#n3_helper_wrapper',
    cMODAL_TRIGGER: '#support',
    
    //functions
    addEventModalWindow: function () {
        $v(this.cMODAL_TRIGGER).addEvent('click', (pEvent) => {
            $v('#settings .selected').clearModals(this.cMODAL_TRIGGER, this.cMODAL_WINDOW);
            $v(this.cMODAL_WINDOW).toggleVisibility();
            $v(this.cMODAL_TRIGGER).toggleSelected();
        });
    }
}
