// Owner settings. Amounts are INR. Change these values and republish the Site.
export const youtubeSettings = {
  rateLabel: 'Illustrative',
  cpv: 0.16,                 // INR per paid view
  cpm: 100,               // INR per thousand impressions
  taxPercent: null,       // null until the applicable percentage is confirmed
  taxBase: 'management',  // 'management' or 'subtotal'
  formats: {
    skippable: {name:'Skippable in-stream',model:'CPV'},
    feed: {name:'In-feed',model:'CPV'},
    shorts: {name:'YouTube Shorts',model:'CPV'},
    bumper: {name:'Bumper',model:'CPM'},
    nonSkip: {name:'Non-skippable in-stream',model:'CPM'}
  },
  packages: [
    {id:'starter',name:'Starter',spend:799,fee:200,days:'3–5',formats:['skippable','feed'],features:['Skippable and In-Feed Ads','Basic audience targeting','Campaign summary']},
    {id:'growth',name:'Artist Growth',spend:1999,fee:500,days:'5–7',formats:['skippable','feed'],features:['Skippable and In-Feed Ads','Genre and language targeting','Campaign optimization','Performance report']},
    {id:'pro',name:'Professional',spend:3999,fee:1000,days:'7–15',features:['Multiple eligible ad formats','Advanced audience targeting','Detailed analytics']},
    {id:'premium',name:'Premium',spend:7999,fee:2000,days:'15–30',features:['Multi-format campaign strategy','International targeting','Dedicated campaign support']},
    {id:'enterprise',name:'Record Label / Enterprise',features:['Multiple song campaigns','Monthly advertising management']},
    {id:'custom',name:'Custom budget'}
  ]
};
