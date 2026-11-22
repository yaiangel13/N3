var gCurrentLevel = null;
var gCurrentIssue = null;
var gDeepLevel = null;

//clear functions
clearIssueSelector = function () {
    $v('#issues>#issue_selector>button>selectedcontent').innerHTML('');
    
    vIssues = $v('#issues>#issue_selector>option').nodes;
    if (vIssues != undefined && vIssues.length != 0) {
        vIssues.forEach((pNode) => {
            document.getElementById('issue_selector').removeChild(pNode);
        });
    }
}

clearLevel = function () {
    //reset statusbar
    $v('#statusbar>#status').innerHTML(gDEFAULT_TITLE);

    //clear selected level
    $v('#' + gCurrentLevel).removeClass('selected');

    //clear globals
    gCurrentLevel = null;
    gCurrentIssue = null;
    gDeepLevel = null;
    
    //hide and clear nav + note
    $v('#aside').css('visibility','hidden');
    $v('#aside').innerHTML('');
    $v('#note').css('visibility','hidden');
    $v('#note>#note_content').innerHTML('');
    //clear issues
    clearIssueSelector();
}

clearNote = function () {
    //clear globals
    gCurrentIssue = null;
    gDeepLevel = null;
    
    //hide and clear note
    $v('#aside>div.selected').removeClass('selected');
    $v($v().MAIN_NOTE_NODE).innerHTML('');
    $v('#note').css('visibility','hidden');
    //clear issues
    clearIssueSelector();
}

clearNoteStatusbar = function () {
    clearIssueSelector();
    resetPracticeOptions();
}

//paginator functionality
setPracticeOptions = function (pEnable) {
    if (pEnable) {
        $v('#practice_options').removeClass('disabled');
    } else {
        $v('#practice_options').addClass('disabled');
    }
}

setPaginartor = function (pEnable) {
    if (pEnable) {
        $v('#paginator>#paginator_back').removeClass('disabled');
        $v('#paginator>#paginator_forward').removeClass('disabled');
        $v('#issues>#issue_selector').removeClass('disabled');
    } else {
        $v('#paginator>#paginator_back').addClass('disabled');
        $v('#paginator>#paginator_forward').addClass('disabled');
        $v('#issues>#issue_selector').addClass('disabled');
    }
}

setPaginatorArrows = function () {
    var vDeepLevel = gDeepLevel.split('-');
    var vIssues = gMenu.levels[vDeepLevel[0]].nav[vDeepLevel[1]].issues;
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
}

loadContentForward = function(pForward) {
    var vDeepLevel = gDeepLevel.split('-');
    var vIssueDeep = (vDeepLevel[2] == undefined) ? 0 : Number(vDeepLevel[2]);
    var vNextIssueDeep = (pForward) ? vIssueDeep + 1 : vIssueDeep - 1;

    //get values to make current issue ID
    var vLevelID = gMenu.levels[vDeepLevel[0]].id;
    var vNavID = gMenu.levels[vDeepLevel[0]].nav[vDeepLevel[1]].id;
    var vIssueFile = gMenu.levels[vDeepLevel[0]].nav[vDeepLevel[1]].issues[vNextIssueDeep].file;
    var vIssueTitle = gMenu.levels[vDeepLevel[0]].nav[vDeepLevel[1]].issues[vNextIssueDeep].title;

    //refresh globals
    gCurrentIssue = vLevelID + '-' + vNavID + '-' + vIssueFile;
    gDeepLevel = vDeepLevel[0] + '-' + vDeepLevel[1] + '-' + vNextIssueDeep;

    //load content by triggering the onChange of the issue selector
    console.log('[loadContentForward][SET NEXT ISSUE][' + gDeepLevel + '] ' + gCurrentIssue);
    $v('#issues>#issue_selector').value(vIssueTitle);
    $v('#issues>#issue_selector').triggerEvent('change');
}

setPaginatorEvents = function () {
    //back arrow
    $v('#paginator>#paginator_back').addEvent('click', (pEvent) => {
        console.log('[setPaginatorEvents][TRIGGER] ' + pEvent.currentTarget.id);
        loadContentForward(false);
    });
    //forward arrow
    $v('#paginator>#paginator_forward').addEvent('click', (pEvent) => {
        console.log('[setPaginatorEvents][TRIGGER] ' + pEvent.currentTarget.id);
        loadContentForward(true);
    });
    //close
    $v('#paginator>#paginator_close').addEvent('click', (pEvent) => {
        clearNote();
        clearNoteStatusbar();
    });
}

//issue selector functionality
getIssueSelectorIcon = function (pIssueType) {
    switch (pIssueType) {
        case gATTR_EXAM:
            return gICON_EXAM;
        case gATTR_EXERCISE:
            return gICON_EXERCISE;
        case gATTR_FLASHCARD:
            return gICON_FLASHCARD;
        case gATTR_NOTE:
        default:
            return gICON_ISSUE;
    }
}

getIssuePathByID = function (pIssueType, pIssueFile, pNav) {
    var vPathFiller = '';
    switch (pIssueType) {
        case gATTR_EXAM:
            vPathFiller = gPATH_EXAM;
            break;
        case gATTR_EXERCISE:
            vPathFiller = gPATH_EXERCISE;
            break;
        case gATTR_FLASHCARD:
            vPathFiller = gPATH_FLASHCARD;
            break;
        case gATTR_NOTE:
        default:
            vPathFiller = gPATH_NOTE;
            break;
    }

    return pNav + vPathFiller + pIssueFile;
}

setOnChangeIssueSelector = function () {
    $v('#issues>#issue_selector').addEvent('change', (pEvent) => {
        var vTriggerValue = pEvent.target.value;
        $v('#issues>#issue_selector>option').nodes.forEach(pNode => {
            if (pNode.innerText == vTriggerValue) {
                console.log('[ChangeIssueSelector][LOAD CONTENT TRIGGER] ' + pNode.id);
                //set current issue
                gCurrentIssue = pNode.id;
                gDeepLevel = pNode.dataset.deeplvl;

                //update selected issue icon
                $v('#issues>#issues_icon').attr('src', pNode.firstChild.src);
                //enable practice options if proceed
                setPracticeOptions(([gATTR_EXAM, gATTR_EXERCISE].includes(pNode.dataset.context)) ? true : false);
                
                //load note content
                console.log('[ChangeIssueSelector][CURRENT ISSUE][' +gDeepLevel + '] ' + gCurrentIssue);
                $v($v().MAIN_NOTE_NODE).loadContent(gCurrentIssue);
                setPaginatorArrows();
            }
        });
    });
}

loadIssueSelector = function (pIssues, pNav, pDeepLevel) {
    clearIssueSelector();
    
    pIssues.forEach((pIssue, pIdxIssue) => {
        var vIssueIcon = getIssueSelectorIcon(pIssue.type);
        var vIssueID = getIssuePathByID(pIssue.type, pIssue.file, pNav);
        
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
            innerHTML: pIssue.title
        });

        //append issue on selector
        $v('#issues>#issue_selector').appendChilds(vOptionElement);
        $v('#issues>#issue_selector>#' + vIssueID).appendChilds([vOptionImg, vOptionSpan]);
    });

    //update selector icon to match first issue type
    $v('#issues>#issues_icon').attr('src', getIssueSelectorIcon(pIssues[0].type));
}

//content functionality
loadContentEvent = function (pEvent) {
    var vTriggerID = pEvent.currentTarget.id;
    var vContext = $v('#' + vTriggerID).attr('data-context');
    var vDeepLevel = $v('#' + vTriggerID).attr('data-deep').split('-');
    gDeepLevel = vDeepLevel.join('-');
    
    console.log('[loadContentEvent][LOAD CONTENT TRIGGER] ' + vTriggerID);
    if (vContext != gATTR_EXAM) {
        if ($v('#' + vTriggerID).attr('data-issues') == 'true') {
            var vIssues = gMenu.levels[vDeepLevel[0]].nav[vDeepLevel[1]].issues;
            //set current issue to main issue of nav
            gCurrentIssue = getIssuePathByID(vIssues[0].type, vIssues[0].file, vTriggerID);
            loadIssueSelector(vIssues, vTriggerID, gDeepLevel);
            setPaginartor((vIssues.length > 1) ? true : false);
        } else {
            setPaginartor(false);
        }
    } else {
        setPaginartor(false);
    }

    console.log('[loadContentEvent][CURRENT ISSUE][' + gDeepLevel + '] ' + gCurrentIssue);

    //disable practice options as mostly all context don't use them
    setPracticeOptions(false);

    switch (vContext) {
        case gATTR_MD:
            loadIssueSelector([{
                title: pEvent.currentTarget.innerHTML,
                type: vContext,
                file: vIssues[0].file
            }], vTriggerID, gDeepLevel);
            //process MD file and break execution
            $v().processMD(vIssues[0].file);
            $v('#note').css('visibility','visible');
            return;
        case gATTR_EXAM:
            //set current issue to exam of nav
            gCurrentIssue = vTriggerID;
            loadIssueSelector([{
                title: 'EXAM: ' + pEvent.currentTarget.parentElement.innerText,
                type: vContext,
                file: vTriggerID.split('-').slice(-1)
            }]);
            //enable practice options
            setPracticeOptions(true);
            //call practice module
            break;
        case gATTR_FILE:
            loadIssueSelector([{
                title: pEvent.currentTarget.innerHTML,
                type: vContext,
                file: vIssues[0].file
            }], vTriggerID, gDeepLevel);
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
        case gATTR_NAV:
        default:
            //nothing extra to do, just load content
            break;
    }

    $v($v().MAIN_NOTE_NODE).loadContent(gCurrentIssue);
    $v('#note').css('visibility','visible');
    setPaginatorArrows();
}

//level functionality
parseLevelMenu = function () {
    gMenu.levels.forEach((pLevel, pIdxLevel) => {
        if (pLevel.id == gCurrentLevel) {
            //set statusbar
            $v('#statusbar>#status').innerHTML(pLevel.title);

            pLevel.nav.forEach((pNav, pIdxNav) => {
                var vNavID = pLevel.id + '-' + pNav.id;
                var vDeepLevel = pIdxLevel + '-' + pIdxNav;

                var vNavElement = $v().createElement({
                    label: 'div',
                    id: vNavID,
                    classes: ['navbar'],
                    attrs: [{attr: 'data-context', value: gATTR_NAV}, {attr: 'data-deep', value: vDeepLevel}],
                    innerHTML: pNav.title
                });

                $v('#aside').appendChilds(vNavElement);

                //set nav event
                $v('#aside>#' + vNavID).addEvent('click', (pEvent) => {
                    var vEventTarget = pEvent.currentTarget.id;
                    var vCurrentLevel = $v('#aside>div.selected').attr('id');

                    //clear current level
                    clearNote();
                    resetPracticeOptions();

                    //if same level triggered prevent reload
                    if (vCurrentLevel != vEventTarget) {
                        //clear current selected nav and/or exam
                        $v('#aside>div.selected').removeClass('selected');
                        $v('#aside>div>img').removeClass('selected');
                        //set event nav and load his content
                        $v('#' + pEvent.currentTarget.id).toggleSelected();
                        loadContentEvent(pEvent);
                    }
                });

                //set attributes if need
                if (pNav.attributes != undefined && pNav.attributes.length != 0) {
                    pNav.attributes.forEach(pAttribute => {
                        switch (pAttribute) {
                            case gATTR_BETA:
                                $v('#aside>#' + vNavID).addClass('beta');
                                break;
                            case gATTR_DISABLED:
                                $v('#aside>#' + vNavID).addClass('disabled');
                                break;
                            case gATTR_EXAM:
                                var vExamID = vNavID + gPATH_EXAM + vNavID.split('-')[1];
                                var vBtnExam = $v().createElement({
                                    label: 'img',
                                    id: vExamID,
                                    classes: ['icon','menu_icon'],
                                    attrs: [
                                        {attr: 'src', value: gICON_EXAM}, {attr: 'alt', value: 'exam'},
                                        {attr: 'data-context', value: pAttribute}, {attr: 'data-deep', value: vDeepLevel}
                                    ]
                                });

                                $v('#aside>#' + vNavID).appendChilds(vBtnExam);

                                //set exam icon event
                                $v('#aside>#' + vNavID + '>#' + vExamID).addEvent('click', (pEvent) => {
                                    var vEventTarget = pEvent.currentTarget.id;
                                    var vCurrentExam = $v('#aside>div>img.selected').attr('id');

                                    //clear current selected exam and his nav
                                    $v('#aside>div>img').removeClass('selected');
                                    clearNote();

                                    //if same exam triggered prevent reload
                                    if (vCurrentExam != vEventTarget) {
                                        //set event exam and his nav and load exam content
                                        $v('#' + pEvent.currentTarget.parentElement.id).toggleSelected();
                                        $v('#' + pEvent.currentTarget.id).toggleSelected();
                                        loadContentEvent(pEvent);
                                    }
                                    pEvent.stopPropagation();
                                });
                                break;
                            case gATTR_NAV:
                            case gATTR_MD:
                            case gATTR_FILE:
                            default:
                                $v('#aside>#' + vNavID).attr('data-context', pAttribute);
                                break;
                        }
                    });
                }

                //set issues
                if (pNav.issues != undefined && pNav.issues.length != 0) {
                    $v('#aside>#' + vNavID).attr('data-issues', 'true');
                }
            });
        }
    });
}

loadLevelEvents = function () {
    $v('#statusbar>#status').innerHTML(gDEFAULT_TITLE);
    setPaginatorEvents();

    $v('#options>div').addEvent('click', (pEvent) => {
        var vEventTarget = pEvent.currentTarget.id;
        var vCurrentLevel = gCurrentLevel;
        
        //clear current level
        clearLevel();

        //if same level triggered prevent reload
        if (vCurrentLevel != vEventTarget) {
            //set event level and load his menu
            gCurrentLevel = vEventTarget;
            $v('#' + gCurrentLevel).addClass('selected');
            parseLevelMenu();
            $v('#aside').toggleVisibility();
        }
    });
}
