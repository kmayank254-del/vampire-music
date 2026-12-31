const shared = [
  'Unlimited releases', 'Distribution to 230+ digital music services',
  'Choose a song excerpt for a caller ringback tone (CRBT)',
  'Keep 100% of your royalties', 'Quarterly royalty payments',
  'Email and live chat support', 'Digital rights management'
];
const labelFeatures = ['Music promotion services', 'YouTube channel whitelisting', 'Publishing registration'];
export const plans = [
  {name:'Artist', price:'₹2,000', audience:'For solo artists and bands', scope:'1 artist · No label', extras:[]},
  {name:'Label', price:'₹5,000', audience:'For record labels', scope:'Unlimited artists · 1 label', recommended:true, extras:labelFeatures},
  {name:'Multi-Label', price:'₹10,000', audience:'For production and management companies with sub-labels', scope:'Unlimited artists · Unlimited labels', extras:[...labelFeatures,'Shared portal for rights holders','Dedicated label manager']}
];
const dashboardUrl = 'https://app.vampiremusic.in/sign-in?next=%2Fhome';

export function pricing() {
  const items = features => features.map(feature=>`<li>${feature}</li>`).join('');
  return `<section id="plans"><div class="section-title"><p class="eyebrow">Annual Plans</p><h2>Distribution plans</h2><p>Existing client? Open your portal directly. New artist or label? Request onboarding below and we will set up your workspace.</p></div>
    <div class="price-grid">${plans.map(plan=>`<article class="price-card"><h3>${plan.name}</h3>${plan.recommended?'<strong class="tag plan-badge">Most Popular for Labels</strong>':''}<p>${plan.audience}</p>
    <p class="price"><b>${plan.price}</b> / year</p><strong>${plan.scope}</strong>
    <ul>${items([...shared.slice(0,2), ...plan.extras])}</ul>
    <div class="card-cta-stack">
      <a class="btn" href="${dashboardUrl}" aria-label="Get Started with the ${plan.name} plan">Get Started</a>
      <a class="btn secondary" href="#inquiry" data-plan="${plan.name}">New? Request ${plan.name} Onboarding</a>
    </div></article>`).join('')}</div>
    <div class="included"><h3>Included in every plan</h3><ul>${items(shared.slice(2))}</ul></div></section>`;
}
