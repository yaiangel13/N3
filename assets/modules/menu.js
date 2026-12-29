let gMENU_MODULE = {
    //CONSTANTS
    //STATUSBAR DEFAULT
    cDEFAULT_TITLE: 'N3 ~ Nolja Nugget Notes',
    //ATTRIBUTES
    cATTR_BETA: 'beta',
    cATTR_DISABLED: 'disabled',
    cATTR_NAV: 'nav',
    cATTR_MD: 'md', //markdown file, process with vQuery.processMD() call
    cATTR_FILE: 'file', //file system, render files like PDF
    //ISSUE TYPES:
    cATTR_NOTE: 'note', //regular HTML file
    cATTR_TEST: 'ts', //test, process with `practice` module
    cATTR_EXERCISE: 'ex', //exercise, process with `practice` module
    cATTR_FLASHCARD: 'fs', //flashcards, process with `practice` module
    //ISSUE FOLDERS
    cPATH_NOTE: '-',
    cPATH_TEXT: '-practice-ts-',
    cPATH_EXERCISE: '-practice-ex-',
    cPATH_FLASHCARD: '-practice-fs-',
    //ISSUE ICONS
    cICON_ISSUE: './assets/img/issues/issue.png',
    cICON_EXERCISE: './assets/img/issues/exercise.png',
    cICON_FLASHCARD: './assets/img/issues/flashcards.png',
    cICON_TEST: './assets/img/aside/test.png',
    
    //GLOBALS
    gCURRENT_LEVEL: null,
    gCURRENT_ISSUE: null,
    gDEEP_LEVEL: null,
    gMENU: {levels: []},

    //FUNCTIONS
    //clear functions
    clearIssueSelector: function () {
        $v('#issues>#issue_selector>button>selectedcontent').innerHTML('');
        
        vIssues = $v('#issues>#issue_selector>option').nodes;
        if (vIssues != undefined && vIssues.length != 0) {
            vIssues.forEach((pNode) => {
                document.getElementById('issue_selector').removeChild(pNode);
            });
        }
    },

    clearLevel: function () {
        //reset statusbar
        $v('#statusbar>#status').innerHTML(this.cDEFAULT_TITLE);

        //clear selected level
        $v('#' + this.gCURRENT_LEVEL).removeClass('selected');

        //clear globals
        this.gCURRENT_LEVEL = null;
        this.gCURRENT_ISSUE = null;
        this.gDEEP_LEVEL = null;
        
        //hide and clear nav + note
        $v('#aside').css('visibility','hidden');
        $v('#aside').innerHTML('');
        $v('#note').css('visibility','hidden');
        $v('#note>#note_content').innerHTML('');
        //clear issues
        this.clearIssueSelector();
    },

    clearNote: function () {
        //clear globals
        this.gCURRENT_ISSUE = null;
        this.gDEEP_LEVEL = null;
        
        //hide and clear note
        $v('#aside>div.selected').removeClass('selected');
        $v($v().MAIN_NOTE_NODE).innerHTML('');
        $v('#note').css('visibility','hidden');
        //clear issues
        this.clearIssueSelector();
    },

    clearNoteStatusbar: function () {
        this.clearIssueSelector();
        gPRACTICE_MODULE.resetPracticeOptions();
    },

    //paginator functionality
    setPracticeOptions: function (pEnable) {
        if (pEnable) {
            $v('#practice_options').removeClass('disabled');
        } else {
            $v('#practice_options').addClass('disabled');
        }
    },

    setPaginartor: function (pEnable) {
        if (pEnable) {
            $v('#paginator>#paginator_back').removeClass('disabled');
            $v('#paginator>#paginator_forward').removeClass('disabled');
            $v('#issues>#issue_selector').removeClass('disabled');
        } else {
            $v('#paginator>#paginator_back').addClass('disabled');
            $v('#paginator>#paginator_forward').addClass('disabled');
            $v('#issues>#issue_selector').addClass('disabled');
        }
    },

    setPaginatorArrows: function () {
        var vDeepLevel = this.gDEEP_LEVEL.split('-');
        var vIssues = this.gMENU.levels[vDeepLevel[0]].nav[vDeepLevel[1]].issues;
        var vIssueDeep = (vDeepLevel[2] == undefined) ? 1 : Number(vDeepLevel[2]) + 1;

        //clean disabled
        $v('#paginator>#paginator_back').removeClass('disabled');
        $v('#paginator>#paginator_back').removeClass('disabled');

        //if not issued return
        if (vIssues.length == 0) return;

        //back arrow
        if (vIssueDeep == 1) $v('#paginator>#paginator_back').addClass('disabled');
        if (vIssueDeep != 1) $v('#paginator>#paginator_back').removeClass('disabled');

        //forward arrow
        if (vIssueDeep < vIssues.length) $v('#paginator>#paginator_forward').removeClass('disabled');
        if (vIssueDeep == vIssues.length) $v('#paginator>#paginator_forward').addClass('disabled');
    },

    loadContentForward: function(pForward) {
        var vDeepLevel = this.gDEEP_LEVEL.split('-');
        var vIssueDeep = (vDeepLevel[2] == undefined) ? 0 : Number(vDeepLevel[2]);
        var vNextIssueDeep = (pForward) ? vIssueDeep + 1 : vIssueDeep - 1;

        //get values to make current issue ID
        var vLevelID = this.gMENU.levels[vDeepLevel[0]].id;
        var vNavID = this.gMENU.levels[vDeepLevel[0]].nav[vDeepLevel[1]].id;
        var vIssueFile = this.gMENU.levels[vDeepLevel[0]].nav[vDeepLevel[1]].issues[vNextIssueDeep].file;
        var vIssueType = this.gMENU.levels[vDeepLevel[0]].nav[vDeepLevel[1]].issues[vNextIssueDeep].type;
        var vIssueTitle = this.gMENU.levels[vDeepLevel[0]].nav[vDeepLevel[1]].issues[vNextIssueDeep].title;

        //refresh globals
        this.gCURRENT_ISSUE = vLevelID + '-' + vNavID + this.getIssuePathByID(vIssueType, vIssueFile);
        this.gDEEP_LEVEL = vDeepLevel[0] + '-' + vDeepLevel[1] + '-' + vNextIssueDeep;

        //load content by triggering the onChange of the issue selector
        console.log('[loadContentForward][SET NEXT ISSUE][' + this.gDEEP_LEVEL + '] ' + this.gCURRENT_ISSUE);
        $v('#issues>#issue_selector').value(this.getIssuePrefixByID(vIssueType) + vIssueTitle);
        $v('#issues>#issue_selector').triggerEvent('change');
    },

    setPaginatorEvents: function () {
        //back arrow
        $v('#paginator>#paginator_back').addEvent('click', (pEvent) => {
            console.log('[setPaginatorEvents][TRIGGER] ' + pEvent.currentTarget.id);
            this.loadContentForward(false);
        });
        //forward arrow
        $v('#paginator>#paginator_forward').addEvent('click', (pEvent) => {
            console.log('[setPaginatorEvents][TRIGGER] ' + pEvent.currentTarget.id);
            this.loadContentForward(true);
        });
        //close
        $v('#paginator>#paginator_close').addEvent('click', (pEvent) => {
            this.clearNote();
            this.clearNoteStatusbar();
        });
    },

    //issue selector functionality
    getIssueSelectorIcon: function (pIssueType) {
        switch (pIssueType) {
            case this.cATTR_TEST:
                return this.cICON_TEST;
            case this.cATTR_EXERCISE:
                return this.cICON_EXERCISE;
            case this.cATTR_FLASHCARD:
                return this.cICON_FLASHCARD;
            case this.cATTR_NOTE:
            default:
                return this.cICON_ISSUE;
        }
    },

    getIssuePathByID: function (pIssueType, pIssueFile, pNav = '') {
        var vPathFiller = '';
        switch (pIssueType) {
            case this.cATTR_TEST:
                vPathFiller = this.cPATH_TEXT;
                break;
            case this.cATTR_EXERCISE:
                vPathFiller = this.cPATH_EXERCISE;
                break;
            case this.cATTR_FLASHCARD:
                vPathFiller = this.cPATH_FLASHCARD;
                break;
            case this.cATTR_NOTE:
            default:
                vPathFiller = this.cPATH_NOTE;
                break;
        }

        return pNav + vPathFiller + pIssueFile;
    },

    getIssuePrefixByID: function (pIssueType) {
        var vPathFiller = '';
        switch (pIssueType) {
            case this.cATTR_TEST:
                return 'Test: ';
            case this.cATTR_EXERCISE:
                return 'Practice: ';
            case this.cATTR_FLASHCARD:
                return 'Flashcards: ';
            case this.cATTR_NOTE:
            default:
                return '';
        }
    },

    setOnChangeIssueSelector: function () {
        $v('#issues>#issue_selector').addEvent('change', (pEvent) => {
            var vTriggerValue = pEvent.target.value;
            $v('#issues>#issue_selector>option').nodes.forEach(pNode => {
                if (pNode.innerText == vTriggerValue) {
                    console.log('[ChangeIssueSelector][LOAD CONTENT TRIGGER] ' + pNode.id);
                    //set current issue
                    this.gCURRENT_ISSUE = pNode.id;
                    this.gDEEP_LEVEL = pNode.dataset.deeplvl;

                    //update selected issue icon
                    $v('#issues>#issues_icon').attr('src', pNode.firstChild.src);
                    //enable practice options if proceed
                    this.setPracticeOptions(([this.cATTR_TEST, this.cATTR_EXERCISE].includes(pNode.dataset.context)) ? true : false);
                    
                    //load note content
                    console.log('[ChangeIssueSelector][CURRENT ISSUE][' +this.gDEEP_LEVEL + '] ' + this.gCURRENT_ISSUE);
                    switch (pNode.dataset.context) {
                        case this.cATTR_EXERCISE:
                        case this.cATTR_TEST:
                            //enable practice options
                            this.setPracticeOptions(true);
                            //call practice module to get the practice JSON and process it
                            gPRACTICE_MODULE.processPracticeFile(this.gCURRENT_ISSUE, pNode.dataset.limit);
                            break;
                        case this.cATTR_MD:
                        case this.cATTR_FILE:
                        case this.cATTR_FLASHCARD:
                        case this.cATTR_NAV:
                        case this.cATTR_NOTE:
                        default:
                            //just get the content and render
                            $v($v().MAIN_NOTE_NODE).loadContent(this.gCURRENT_ISSUE);
                            break;
                    }
                    this.setPaginatorArrows();
                    gPRACTICE_MODULE.resetPracticeOptions();
                    return;
                }
            });
        });
    },

    loadIssueSelector: function (pIssues, pNav, pDeepLevel) {
        this.clearIssueSelector();
        
        pIssues.forEach((pIssue, pIdxIssue) => {
            var vIssueIcon = this.getIssueSelectorIcon(pIssue.type);
            var vIssueID = this.getIssuePathByID(pIssue.type, pIssue.file, pNav);
            var vPrefix = this.getIssuePrefixByID(pIssue.type);
            
            var vOptionElement = $v().createElement({
                label: 'option',
                id: vIssueID,
                attrs: [{attr: 'data-context', value: pIssue.type}, {attr: 'data-deeplvl', value: pDeepLevel + '-' + pIdxIssue}]
            });

            var vOptionImg = $v().createElement({
                label: 'img',
                classes: ['icon','menu_icon'],
                attrs: [{attr: 'src', value: vIssueIcon}, {attr: 'alt', value: vIssueIcon.split('/').pop().split('.')[0]}]
            });

            var vOptionSpan = $v().createElement({
                label: 'span',
                classes: ['issue_name'],
                innerHTML: vPrefix + pIssue.title
            });

            //append issue on selector
            $v('#issues>#issue_selector').appendChilds(vOptionElement);
            $v('#issues>#issue_selector>#' + vIssueID).appendChilds([vOptionImg, vOptionSpan]);

            //set test limit time if needed
            if (pIssue.type == this.cATTR_TEST) $v('#issues>#issue_selector>#' + vIssueID).attr('data-limit', pIssue.limit);
        });

        //update selector icon to match first issue type
        $v('#issues>#issues_icon').attr('src', this.getIssueSelectorIcon(pIssues[0].type));
    },

    //content functionality
    addIconTag: function (pTargetID, pIcon) {
        var vIconTag = $v().createElement({
            label: 'img',
            classes: ['icon','menu_icon','icon-tag'],
            attrs: [{attr: 'src', value: pIcon}, {attr: 'alt', value: pIcon.split('/').pop().split('.')[0]}]
        });

        $v(pTargetID).appendChilds(vIconTag);
    },

    loadContentEvent: function (pEvent) {
        var vTriggerID = pEvent.currentTarget.id;
        var vContext = $v('#' + vTriggerID).attr('data-context');
        var vDeepLevel = $v('#' + vTriggerID).attr('data-deep').split('-');
        this.gDEEP_LEVEL = vDeepLevel.join('-');
        
        console.log('[loadContentEvent][LOAD CONTENT TRIGGER] ' + vTriggerID);
        if ($v('#' + vTriggerID).attr('data-issues') == 'true') {
            var vIssues = this.gMENU.levels[vDeepLevel[0]].nav[vDeepLevel[1]].issues;
            //set current issue to main issue of nav
            this.gCURRENT_ISSUE = this.getIssuePathByID(vIssues[0].type, vIssues[0].file, vTriggerID);
            this.loadIssueSelector(vIssues, vTriggerID, this.gDEEP_LEVEL);
            this.setPaginartor((vIssues.length > 1) ? true : false);
        } else {
            this.setPaginartor(false);
        }

        console.log('[loadContentEvent][CURRENT ISSUE][' + this.gDEEP_LEVEL + '] ' + this.gCURRENT_ISSUE);

        //disable practice options as mostly all context don't use them
        this.setPracticeOptions(false);

        switch (vContext) {
            case this.cATTR_MD:
                this.loadIssueSelector([{
                    title: pEvent.currentTarget.innerHTML,
                    type: vContext,
                    file: vIssues[0].file
                }], vTriggerID, this.gDEEP_LEVEL);
                //process MD file and break execution
                $v().processMD(vIssues[0].file);
                $v('#note').css('visibility','visible');
                return;
            case this.cATTR_FILE:
                this.loadIssueSelector([{
                    title: pEvent.currentTarget.innerHTML,
                    type: vContext,
                    file: vIssues[0].file
                }], vTriggerID, this.gDEEP_LEVEL);
                //TODO: change file processing after beta file module beta ended
                //call file process module
                $v('#note').css('visibility','visible');
                $v($v().MAIN_NOTE_NODE).innerHTML('\
                    <div id="main-content">\
                        <h2>File Module <span class="beta"></span></h2>\
                        <p>The File module is currently in beta</p>\
                        <p>The requested file will open in a new tab - please allow pop-up windows</p>\
                    </div>\
                ');
                $v($v().MAIN_NOTE_NODE).addWatermark();
                window.open('./' + vIssues[0].file + '.pdf', '_blank', 'noopener,noreferrer');
                return;
            case this.cATTR_TEST:
            case this.cATTR_EXERCISE:
            case this.cATTR_FLASHCARD:
            case this.cATTR_NOTE:
            case this.cATTR_NAV:
            default:
                //nothing extra to do, just load content
                break;
        }

        $v($v().MAIN_NOTE_NODE).loadContent(this.gCURRENT_ISSUE);
        $v('#note').css('visibility','visible');
        this.setPaginatorArrows();
    },

    //level functionality
    parseLevelMenu: function () {
        this.gMENU.levels.forEach((pLevel, pIdxLevel) => {
            if (pLevel.id == this.gCURRENT_LEVEL) {
                //set statusbar
                $v('#statusbar>#status').innerHTML(pLevel.title);

                pLevel.nav.forEach((pNav, pIdxNav) => {
                    var vNavID = pLevel.id + '-' + pNav.id;
                    var vDeepLevel = pIdxLevel + '-' + pIdxNav;

                    var vNavElement = $v().createElement({
                        label: 'div',
                        id: vNavID,
                        classes: ['navbar'],
                        attrs: [{attr: 'data-context', value: this.cATTR_NAV}, {attr: 'data-deep', value: vDeepLevel}],
                        innerHTML: pNav.title
                    });

                    $v('#aside').appendChilds(vNavElement);

                    //set nav event
                    $v('#aside>#' + vNavID).addEvent('click', (pEvent) => {
                        var vEventTarget = pEvent.currentTarget.id;
                        var vCurrentLevel = $v('#aside>div.selected').attr('id');

                        //clear current level
                        this.clearNote();
                        gPRACTICE_MODULE.resetPracticeOptions();

                        //if same level triggered prevent reload
                        if (vCurrentLevel != vEventTarget) {
                            //clear current selected nav and/or exam
                            $v('#aside>div.selected').removeClass('selected');
                            //set event nav and load his content
                            $v('#' + pEvent.currentTarget.id).toggleSelected();
                            this.loadContentEvent(pEvent);
                        }
                    });

                    //set attributes if need
                    if (pNav.attributes != undefined && pNav.attributes.length != 0) {
                        pNav.attributes.forEach(pAttribute => {
                            switch (pAttribute) {
                                case this.cATTR_BETA:
                                    $v('#aside>#' + vNavID).addClass('beta');
                                    break;
                                case this.cATTR_DISABLED:
                                    $v('#aside>#' + vNavID).addClass('disabled');
                                    break;
                                case this.cATTR_TEST:
                                case this.cATTR_EXERCISE:
                                case this.cATTR_FLASHCARD:
                                case this.cATTR_NOTE:
                                case this.cATTR_NAV:
                                case this.cATTR_MD:
                                case this.cATTR_FILE:
                                default:
                                    $v('#aside>#' + vNavID).attr('data-context', pAttribute);
                                    break;
                            }
                        });
                    }

                    //set issues
                    if (pNav.issues != undefined && pNav.issues.length != 0) {
                        $v('#aside>#' + vNavID).attr('data-issues', 'true');

                        var vHasEx = false;
                        var vHasTs = false;
                        var vHasFs = false;

                        pNav.issues.forEach(pIssue => {
                            switch (pIssue.type) {
                                case this.cATTR_TEST:
                                    vHasTs = true;
                                    break;
                                case this.cATTR_EXERCISE:
                                    vHasEx = true;
                                    break;
                                case this.cATTR_FLASHCARD:
                                    vHasFs = true;
                                    break;
                                case this.cATTR_NOTE:
                                default:
                                    //nothing to render
                                    break;
                            }

                            if (vHasEx && vHasTs && vHasFs) return; //if all tags active exit
                        });

                        var vIconTagWrapper = $v().createElement({
                            label: 'div',
                            attrs: [{attr: 'data-context', value: 'tag-wrapper'}]
                        });

                        $v('#aside>#' + vNavID).appendChilds(vIconTagWrapper);

                        if (vHasEx) this.addIconTag('#aside>#' + vNavID + '>div[data-context="tag-wrapper"]', this.cICON_EXERCISE);
                        if (vHasTs) this.addIconTag('#aside>#' + vNavID + '>div[data-context="tag-wrapper"]', this.cICON_TEST);
                        if (vHasFs) this.addIconTag('#aside>#' + vNavID + '>div[data-context="tag-wrapper"]', this.cICON_FLASHCARD);
                    }
                });
            }
        });
    },

    loadLevelEvents: function () {
        $v('#statusbar>#status').innerHTML(this.cDEFAULT_TITLE);
        this.setPaginatorEvents();

        $v('#options>div').addEvent('click', (pEvent) => {
            var vEventTarget = pEvent.currentTarget.id;
            var vCurrentLevel = this.gCURRENT_LEVEL;
            
            //clear current level
            this.clearLevel();

            //if same level triggered prevent reload
            if (vCurrentLevel != vEventTarget) {
                //set event level and load his menu
                this.gCURRENT_LEVEL = vEventTarget;
                $v('#' + this.gCURRENT_LEVEL).addClass('selected');
                this.parseLevelMenu();
                $v('#aside').toggleVisibility();
            }
        });

        return this;
    }
}
