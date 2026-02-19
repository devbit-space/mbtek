/* Publish by EComposer at 2024-06-28 20:20:46*/
                (function(){
                    const Func = (function() {
                        'use strict';
window.__ectimmers = window.__ectimmers ||{};window.__ectimmers["ecom-76kpdmpvvjh"]=  window.__ectimmers["ecom-76kpdmpvvjh"] || {};
if(!this.$el)return;const e=this.$el,i=e.querySelector(".ecom-text_view-more-btn"),t=e.querySelector(".ecom-text_view-less-btn"),n=e.querySelector(".text-content.ecom-html");!n||(i&&i.addEventListener("click",()=>{n.classList.remove("ecom-text--is-mark"),n.style.maxHeight="",i.style.display="none",t.style.display=""}),t&&t.addEventListener("click",()=>{n.classList.add("ecom-text--is-mark"),n.style.maxHeight="var(--ecom-text-height)",t.style.display="none",i.style.display=""}))

                    });
                    
                        document.querySelectorAll('.ecom-76kpdmpvvjh').forEach(function(el){
                            Func.call({$el: el, id: 'ecom-76kpdmpvvjh', settings: {},isLive: true});
                        });
                    
                        document.querySelectorAll('.ecom-0iu7p549uyj').forEach(function(el){
                            Func.call({$el: el, id: 'ecom-0iu7p549uyj', settings: {},isLive: true});
                        });
                    

                })();
            
                (function(){
                    const Func = (function() {
                        'use strict';
window.__ectimmers = window.__ectimmers ||{};window.__ectimmers["ecom-0i1407mumi8b"]=  window.__ectimmers["ecom-0i1407mumi8b"] || {};
if(!this.settings||!this.$el||this.isLive)return;const e=this.$el;let i=e.querySelectorAll('script:not([type="application/json"])');i.length>0&&i.forEach(function(t){let n=document.createElement("script");n.type="text/javascript",n.innerText=t.innerText,t.src&&(n.src=t.src),e.appendChild(n),t.remove()})

                    });
                    
                        document.querySelectorAll('.ecom-0i1407mumi8b').forEach(function(el){
                            Func.call({$el: el, id: 'ecom-0i1407mumi8b', settings: {},isLive: true});
                        });
                    

                })();
            
;try{
 

const waitTime = 3000;

function redirectToRebatePage(usaState) {
    const rebatePages = {
        'Massachusetts': 'https://www.masssave.com/heat-pump-qualified-list',
        'Vermont': 'https://qualifiedproducts.efficiencyvermont.com/evt/products/browse?search.searchGroup=Heat+Pumps+-+Air+to+Water&amp;search.IncomeQualified=False&amp;Brand=Apollo&amp;isFiltered=true',
        'California': 'https://www.energy.ca.gov/rules-and-regulations/appliance-efficiency-regulations-title-20',
        'New York': 'https://www.nyserda.ny.gov/',
    };

    const state = usaState; //.toUpperCase();
    if (rebatePages[state] === undefined) {
        console.log('No rebate page found for state: ', state);
        window.location.href = 'https://mbtek.com/pages/rebate-not-available';
        return;
    }

    // Check if the state is in the list of rebate pages
    if ( !Object.keys(rebatePages).includes(state) ) {
        console.log('State not found in the list of rebate pages');
        window.location.href = 'https://mbtek.com/pages/rebate-not-available';
        return;
    }

    const rebatePage = rebatePages[state];
    if (rebatePage) {
        window.location.href = rebatePage;
    }
}


// Check if the DOM is fully loaded
window.addEventListener('DOMContentLoaded', (event) => {
    console.log('DOM fully loaded and parsed');

    // Get the "state" query param from the URL
    const urlParams = new URLSearchParams(window.location.search);
    const state = urlParams.get('state');
    const type = urlParams.get('type');

    console.log('state: ', state);

    switch (type) {
        case 'rebate':
            console.log('Redirecting to rebate page...');

            //  Set an interval
            setInterval(() => {
                if (state) {
                    console.log('Redirecting to the relevant rebate page...');
                    redirectToRebatePage(state);
                }
            }, waitTime);

            break;
        default:
            console.log('No type specified, so no action taken.');
            
            //  Set an interval
            setInterval(() => {
                    console.log('Redirecting to the relevant rebate page...');
                    window.location.href = 'https://mbtek.com/';
            }, waitTime);

            break;
    }

    if (type === 'rebate') {
        

    }


});


} catch(error){console.error(error);}