/**
 * PRACTICE JSON DEFINITION:
 * [
 *     {
 *         "title": "title",                         // short text  | Block title or heading for the exercise section
 *         "statement": ["statement"],               // text array  | Main exercise multiline prompt or instructions (supports {{GAP}}, {{MARK}}...{{/MARK}})
 *         "cam_reading": 0,                         // number      | Cambridge Reading part tag (1, 5, 6, or 7; 0 = disabled)
 *         "cam_UoE": 0,                             // number      | Cambridge Use of English part tag (2, 3, or 4; 0 = disabled)
 *         "cam_writing": null,                      // short text  | Cambridge Writing text type ("essay", "article", "letter", "email", "review"; null = disabled)
 *         "cam_speaking": 0,                        // number      | Cambridge Speaking part tag (1, 2, 3, or 4; 0 = disabled)
 *         "questions": [
 *             {
 *                 "writeable": false,               // boolean     | True if the question requires a writing space (false = multiple-choice)
 *                 "sortable": false,                // boolean     | True if the question requires sorting gapped texts (REQUIRES writeable: true)
 *                 "statement": "statement",         // text | null | Individual question prompt, sentence, or gapped text to fill in (null if sortable: true)
 *                 "options": ["A", "B", "C", "D"],  // text array  | Multiple-choice options or gapped text fragments to order (supports {{-}})
 *                 "solution": "solution"            // text        | Expected answer, ordered sequence, or explanation for the question
 *             }
 *         ]
 *     }
 * ]
 */

let gPRACTICE_MODULE = {
    //CONTSTANTS
    //ISSUE NAV ICONS
    cICON_TIMER_START: './assets/img/issues/time_start.png',
    cICON_TIMER_INPROG: './assets/img/issues/time_inprog.png',
    cICON_TIMER_OK: './assets/img/issues/time_ok.png',
    cICON_TIMER_KO: './assets/img/issues/time_ko.png',
    //GLOBALS
    gCURRENT_PRACTICE: null,
    gTIMER: null,
    gCHRONO: true,
    gMINUTES: 0,
    gSECONDS: 0,
    
    //FUNCTIONS
    setTimer: function (pLimit) {
        $v('#practice_options>#timer>img').attr('src', this.cICON_TIMER_INPROG);
        
        this.gCHRONO = (pLimit != undefined == 0) ? true : false;
        this.gMINUTES = (pLimit != undefined) ? Number(pLimit) : 0;

        this.gTIMER = setInterval(() => {
            if (this.gCHRONO) {
                this.gSECONDS += 1;
                if(this.gSECONDS == 60){
                    this.gSECONDS = 0;
                    this.gMINUTES++;
                }
            } else {
                this.gSECONDS -= 1;
                if(this.gSECONDS == -1){
                    this.gSECONDS = 59;
                    this.gMINUTES--;
                }
                if (this.gMINUTES == -1) {
                    $v('#practice_options>#timer>img').attr('src', this.cICON_TIMER_KO);
                    console.log('[setTimer][TIMEOUT] Limit time reached');
                    $v('#review').triggerEvent('click');
                }
            }
            $v('#practice_options>#timer>#timer_current').innerHTML(this.gMINUTES.zeros() + ':' + this.gSECONDS.zeros());
        }, 1000);
        console.log('[setTimer][SETTED] ' + ((this.gCHRONO) ? 'Chrono' : 'Countdown') + ' mode setted from ' +
            this.gMINUTES.zeros() + ':' + this.gSECONDS.zeros());
    },

    clearTimer: function () {
        if (this.gTIMER != null) {
            clearInterval(this.gTIMER);
            console.log('[clearTimer][CLEARED] Timer ended at ' + this.gMINUTES.zeros() + ':' + this.gSECONDS.zeros());
            
            if (($v('#practice_options>#timer>img').attr('src') == this.cICON_TIMER_INPROG)) {
                $v('#practice_options>#timer>img').attr('src', this.cICON_TIMER_OK);
            }
            
            this.gTIMER = null;
            this.gLIMIT = 0;
            this.gMINUTES = 0;
            this.gSECONDS = 0;
        }
    },

    resetPracticeOptions: function () {
        //clear timer in case that still running
        this.clearTimer();
        //clean current practice JSON
        this.gCURRENT_PRACTICE = null;
        //reset practice options
        $v('#practice_options>#timer>img').attr('src', this.cICON_TIMER_START);
        $v('#practice_options>#timer>#timer_current').innerHTML('00:00');
        $v('#practice_options>#score>#score_current').innerHTML('0');
        $v('#practice_options>#score>#score_total').innerHTML('0');
        $v('#practice_options>#score').removeClass(['success', 'fail']);
        $v('#practice_options>#timer>#timer_current').removeClass(['success', 'fail']);
        $v('#review').removeClass('disabled');
        $v('#practice_options').css('visibility','hidden');
    },

    setReviewBtnEvent: function () {
        $v('#review').addEvent('click', (pEvent) => {
            var vSuccessTotal = 0;
            var vTotalQuestions = parseInt($v('#practice_options>#score>#score_total').innerHTML());
            var vAvgMargin = 0.6;
            var vAvgControl = vTotalQuestions * vAvgMargin;

            this.gCURRENT_PRACTICE.forEach((pBlock, pIdxBlock) => {
                $v('#practiceBlq' + pIdxBlock).addClass('reviewed');
                pBlock.questions.forEach((pQuestion, pIdxQuestion) => {
                    var vResponse = '';
                    //get selected radio or input typed
                    if (!pQuestion.sortable) {
                        if (!pQuestion.writeable) {
                            vResponse = $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input:checked').value();
                            
                            if (vResponse == pQuestion.solution) {
                                vSuccessTotal++;
                                $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input:checked').addClass('success');
                            } else {
                                $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input:checked').addClass('fail');
                                $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input[value="' + pQuestion.solution + '"]').addClass('success');
                            }
                        } else {
                            vResponse = $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input').value();

                            if (vResponse.toLowerCase() == pQuestion.solution.toLowerCase()) {
                                vSuccessTotal++;
                                $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input').addClass('success');
                            } else {
                                $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input').addClass('fail');

                                var vSolutionWrapper = $v().createElement({
                                    label: 'div',
                                    id: 'practiceBlq' + pIdxBlock + '-question' + pIdxQuestion + '-solutionWrapper',
                                    classes: ['solutionWrapper']
                                });
                                var vSolutionText = $v().createElement({
                                    label: 'span',
                                    attrs: [{attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion}],
                                    innerHTML: 'Correct solution: '
                                });
                                var vCorrectSolution = $v().createElement({
                                    label: 'span',
                                    id: 'practiceBlq' + pIdxBlock + '-question' + pIdxQuestion + '-solution',
                                    classes: ['success'],
                                    attrs: [
                                        {attr: 'data-context', value: 'input-solution'},
                                        {attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion}
                                    ],
                                    innerHTML: pQuestion.solution
                                });
                                $v('#practiceBlq' + pIdxBlock + '-question-wrapper>#practiceBlq' + pIdxBlock + '-question' + pIdxQuestion + '-block')
                                    .appendChilds(vSolutionWrapper)
                                $v('#practiceBlq' + pIdxBlock + '-question' + pIdxQuestion + '-solutionWrapper')
                                    .appendChilds([vSolutionText, vCorrectSolution]);
                            }
                        }
                    } else {
                        vResponse = $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input').value();

                        pQuestion.solution = (Array.isArray(pQuestion.solution)) ? pQuestion.solution : [pQuestion.solution];
                        var vRegExp = new RegExp(pQuestion.solution.join( "|" ), "i"); //flag "i" for ignore case
                        var vSolutionText = '';
                        var vHasError = false;

                        if (vRegExp.test(vResponse.toLowerCase())) {
                            vSuccessTotal++;
                            $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input').addClass('success');
                            vSolutionText = 'Valid options: ';
                        } else {
                            $v('div[data-deep="' + pIdxBlock + '-' + pIdxQuestion + '"]>input').addClass('fail');
                            vSolutionText = 'Correct solution: ';
                            vHasError = true;
                        }
                        
                        if (pQuestion.solution.length != 1 || vHasError) {
                            var vSolutionWrapper = $v().createElement({
                                label: 'div',
                                id: 'practiceBlq' + pIdxBlock + '-question' + pIdxQuestion + '-solutionWrapper',
                                classes: ['solutionWrapper']
                            });
                            var vSolutionLabel = $v().createElement({
                                label: 'span',
                                attrs: [{attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion}],
                                innerHTML: vSolutionText
                            });
                            var vCorrectSolution = $v().createElement({
                                label: 'span',
                                id: 'practiceBlq' + pIdxBlock + '-question' + pIdxQuestion + '-solution',
                                classes: ['success'],
                                attrs: [
                                    {attr: 'data-context', value: 'input-solution'},
                                    {attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion}
                                ],
                                innerHTML: pQuestion.solution.join(' / ')
                            });
                            $v('#practiceBlq' + pIdxBlock + '-question-wrapper>#practiceBlq' + pIdxBlock + '-question' + pIdxQuestion + '-block')
                                .appendChilds(vSolutionWrapper)
                            $v('#practiceBlq' + pIdxBlock + '-question' + pIdxQuestion + '-solutionWrapper')
                                .appendChilds([vSolutionLabel, vCorrectSolution]);
                        }
                    }
                    
                });
            });
            
            console.log('[ReviewBtnEvent][DONE] Review results:' +
                    '\n\t AVG MARGIN: ' + vAvgMargin + ' > REAL: ' + vAvgControl +
                    '\n\t TOTAL: ' + vSuccessTotal + ' / ' + vTotalQuestions +
                    '\n\t FINAL RESULT: ' + ((vSuccessTotal >= vAvgControl) ? 'SUCCESS' : 'FAIL')
            );
            $v('#practice_options>#score>#score_current').innerHTML(vSuccessTotal);
            $v('#practice_options>#score').addClass((vSuccessTotal >= vAvgControl) ? 'success' : 'fail');
            $v('#review').addClass('disabled');
            this.clearTimer();
            $v('#practice_options>#timer>#timer_current').addClass(($v('#practice_options>#timer>img').attr('src') != this.cICON_TIMER_KO) ? 'success' : 'fail');
        });
    },

    shufflePractice: function () {
        var vTotalQuestions = 0;
        var vTotalOptions = 0;

        this.gCURRENT_PRACTICE.shuffle();
        this.gCURRENT_PRACTICE.forEach(pBlock => {
            pBlock.questions.shuffle();
            vTotalQuestions += pBlock.questions.length;
            pBlock.questions.forEach(pQuestion => {
                pQuestion.options.shuffle();
                vTotalOptions += pQuestion.options.length;
            });
        });
        
        console.log('[shufflePractice][DONE] Total shuffled elements: ' + (this.gCURRENT_PRACTICE.length + vTotalQuestions + vTotalOptions) +
            '\n\t BLOCKS: ' + this.gCURRENT_PRACTICE.length +
            '\n\t QUESTIONS: ' + vTotalQuestions +
            '\n\t OPTIONS: ' + vTotalOptions
        );

        return {
            blocks: this.gCURRENT_PRACTICE.length,
            questions: vTotalQuestions,
            options: vTotalOptions
        };
    },

    addCambridgeFlags: function (pTargetID, pFlag = 'simple', pPart = null) {
        $v(pTargetID).attr('data-context', pFlag);
        if (pFlag != 'simple') {
            var vCambridgeFlag = $v().createElement({
                label: 'span',
                classes: ['cambridge', pFlag]
            });
            $v(pTargetID).appendChilds(vCambridgeFlag);
            $v(pTargetID + '>.cambridge').nodes[0].dataset.part = pPart;
        }
    },

    processPracticeFile: function (pAsset, pLimit) {
        pAsset = pAsset.replaceAll('-', '/');
        $v().ajax({
            method: 'GET',
            url: 'assets/content/' + pAsset + '.json'
        }).then((pResponse) => {
            //set current practice JSON
            this.gCURRENT_PRACTICE = JSON.parse(pResponse);
            console.log('[processPracticeFile][CURRENT PRACTICE] ' + pAsset);
            //shuffle current practice JSON
            var vTotals = this.shufflePractice();
            //set totals
            $v('#practice_options>#score>#score_current').innerHTML('?');
            $v('#practice_options>#score>#score_total').innerHTML(vTotals.questions);
            
            //clear note and start rendering
            $v($v().MAIN_NOTE_NODE).innerHTML('');
		    $v($v().MAIN_NOTE_NODE).addWatermark();

            this.gCURRENT_PRACTICE.forEach((pBlock, pIdxBlock) => {
                var vBlockID = 'practiceBlq' + pIdxBlock;
                //render block
                var vBlockElement = $v().createElement({
                    label: 'div',
                    id: vBlockID,
                    attrs: [{attr: 'data-deep', value: pIdxBlock}]
                });
                $v($v().MAIN_NOTE_NODE).appendChilds(vBlockElement);

                var vBlockHeader = $v().createElement({
                    label: 'h2',
                    id: vBlockID + '-title',
                    attrs: [{attr: 'data-deep', value: pIdxBlock}],
                    innerHTML: pBlock.title + ' '
                });
                $v('#' + vBlockID).appendChilds(vBlockHeader);

                //set Cambridge flags
                if (pBlock.cam_reading != 0) this.addCambridgeFlags('#' + vBlockID + '-title', 'cam_reading', pBlock.cam_reading);
                if (pBlock.cam_UoE != 0) this.addCambridgeFlags('#' + vBlockID + '-title', 'cam_UoE', pBlock.cam_UoE);
                if (pBlock.cam_writing != null) this.addCambridgeFlags('#' + vBlockID + '-title', 'cam_writing', pBlock.cam_writing.toUpperCase());
                if (pBlock.cam_speaking != 0) this.addCambridgeFlags('#' + vBlockID + '-title', 'cam_speaking', pBlock.cam_speaking);
                if ($v('#' + vBlockID).attr('data-context') == null) this.addCambridgeFlags('#' + vBlockID);

                //render question block
                var vBlockStatement = $v().createElement({
                    label: 'p',
                    id: vBlockID + '-statement',
                    innerHTML: pBlock.statement.join('<br/>').replaceAll('{{MARK}}','<span class="md_code_line">').replaceAll('{{/MARK}}','</span>')
                });
                $v(' #' + vBlockID).appendChilds(vBlockStatement);

                //render question block
                var vQuestionBlock = $v().createElement({
                    label: 'ol',
                    id: vBlockID + '-question-wrapper'
                });
                $v(' #' + vBlockID).appendChilds(vQuestionBlock);

                pBlock.questions.forEach((pQuestion, pIdxQuestion) => {
                    var vQuestionID = vBlockID + '-question' + pIdxQuestion;
                    //render question block
                    var vQuestionBlockElement = $v().createElement({
                        label: 'div',
                        id: vQuestionID + '-block',
                        attrs: [{attr: 'data-context', value: 'option-wrapper'},{attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion}]
                    });
                    $v(' #' + vBlockID + '-question-wrapper').appendChilds(vQuestionBlockElement);

                    //render statement or gapped text fragments
                    if (!pQuestion.sortable) {
                        var vQuestionStatement = $v().createElement({
                            label: 'li',
                            id: vQuestionID,
                            attrs: [
                                {attr: 'data-context', value: 'statement'},{attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion},
                                {attr: 'data-solution', value: pQuestion.solution}
                            ],
                            innerHTML: pQuestion.statement.replaceAll('{{GAP}}', '&nbsp;<span class="gap"></span>&nbsp;')
                        });
                        $v(' #' + vBlockID + '-question-wrapper>#' + vQuestionID + '-block').appendChilds(vQuestionStatement);

                        if (!pQuestion.writeable) {
                            pQuestion.options.forEach((pOption, pIdxOption) => {
                                var vOptionID = vQuestionID + '-option' + pIdxOption;
                                //render options
                                var vRadioOption = $v().createElement({
                                    label: 'input',
                                    id: vOptionID,
                                    attrs: [
                                        {attr: 'type', value: 'radio'},
                                        {attr: 'name', value: pIdxBlock + '-' + pIdxQuestion},
                                        {attr: 'value', value: pOption.replaceAll('{{-}}','-')},
                                        {attr: 'data-context', value: 'option'},
                                        {attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion + '-' + pIdxOption}
                                    ],
                                    innerHTML: pOption.replaceAll('{{-}}','[NO WORD]')
                                });

                                var vRadioLabel = $v().createElement({
                                    label: 'label',
                                    attrs: [
                                        {attr: 'for', value: vOptionID},
                                        {attr: 'data-context', value: 'label'},
                                        {attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion + '-' + pIdxOption}
                                    ],
                                    innerHTML: pOption.replaceAll('{{-}}','[NO WORD]')
                                });
                                $v('#' + vBlockID + '-question-wrapper>#' + vQuestionID + '-block').appendChilds([vRadioOption, vRadioLabel]);
                            });
                        } else {
                            //render input field
                            var vInpunt = $v().createElement({
                                label: 'input',
                                id: vQuestionID + '-response',
                                attrs: [
                                    {attr: 'type', value: 'text'},
                                    {attr: 'placeholder', value: 'Type here'},
                                    {attr: 'max-length', value: 50},
                                    {attr: 'size', value: 50},
                                    {attr: 'data-context', value: 'input-response'},
                                    {attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion}
                                ]
                            });
                            $v('#' + vBlockID + '-question-wrapper>#' + vQuestionID + '-block').appendChilds(vInpunt);
                        }
                    } else {
                        var vQuestionGapsContainer = $v().createElement({
                            label: 'li',
                            attrs: [
                                {attr: 'data-context', value: 'gap-container'},{attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion},
                                {attr: 'data-solution', value: pQuestion.solution}
                            ]
                        });
                        $v('#' + vBlockID + '-question-wrapper>#' + vQuestionID + '-block').appendChilds(vQuestionGapsContainer);
                        
                        pQuestion.options.forEach((pOption, pIdxOption) => {
                            //render options
                            var vQuestionGap = $v().createElement({
                                label: 'span',
                                classes: ['md_code_line'],
                                attrs: [
                                    {attr: 'data-context', value: 'gap'},
                                    {attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion + '-' + pIdxOption}
                                ],
                                innerHTML: pOption.replaceAll('{{-}}','[NO WORD]')
                            });
                            $v('#' + vBlockID + '-question-wrapper>#' + vQuestionID + '-block>li[data-context="gap-container"][data-deep="' +
                                pIdxBlock + '-' + pIdxQuestion + '"]').appendChilds(vQuestionGap);
                            
                            //render separator between options
                            if (pIdxOption != pQuestion.options.length - 1) {
                                var vQuestionGapSeparator = $v().createElement({
                                    label: 'span',
                                    attrs: [{attr: 'data-context', value: 'gap-separator'}],
                                    innerHTML: ' '
                                });
                                $v('#' + vBlockID + '-question-wrapper>#' + vQuestionID + '-block>li[data-context="gap-container"][data-deep="' +
                                    pIdxBlock + '-' + pIdxQuestion + '"]').appendChilds(vQuestionGapSeparator);
                            }
                        });
                        
                        //render input field
                        var vInpunt = $v().createElement({
                            label: 'input',
                            id: vQuestionID + '-response',
                            attrs: [
                                {attr: 'type', value: 'text'},
                                {attr: 'placeholder', value: 'Type here'},
                                {attr: 'max-length', value: 50},
                                {attr: 'size', value: 50},
                                {attr: 'data-context', value: 'input-response'},
                                {attr: 'data-deep', value: pIdxBlock + '-' + pIdxQuestion}
                            ]
                        });
                        $v('#' + vBlockID + '-question-wrapper>#' + vQuestionID + '-block').appendChilds(vInpunt);
                    }
                });
            });
            $v('#practice_options').css('visibility','visible');
            this.setTimer(pLimit);
        }).catch((pResponse) => {
            console.log(pResponse.message);
        });
    }
}
