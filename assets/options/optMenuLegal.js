gMENU_MODULE.gMENU.levels.push({
    id: 'legal',
    title: 'About N3, legal info and preferences',
    nav: [
        {id: 'about', title: 'About N3', attributes: [gMENU_MODULE.cATTR_MD], issues: [{file: 'README'}]},
        {id: 'changelog', title: 'Version history', attributes: [gMENU_MODULE.cATTR_MD], issues: [{file: 'CHANGELOG'}]},
        {id: 'license', title: 'N3 License', attributes: [gMENU_MODULE.cATTR_MD], issues: [{file: 'LICENSE'}]},
        {id: 'code_of_conduct', title: 'Code of conduct and terms of use', attributes: [gMENU_MODULE.cATTR_MD], issues: [
            {file: 'CODE_OF_CONDUCT'}
        ]},
        {id: 'user_manual', title: 'User manual', attributes: [gMENU_MODULE.cATTR_BETA, gMENU_MODULE.cATTR_FILE], issues: [{file: 'N3_User_Manual'}]},
        {id: 'settings', title: 'Settings', attributes: [gMENU_MODULE.cATTR_DISABLED]},
    ]
});
