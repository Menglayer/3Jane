import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('index.html', import.meta.url),'utf8').split('<script type="module">')[1];
const {estimate,initialMarkets,DEFAULTS}=Function(source.split('const paths =')[0]+';return {estimate,initialMarkets,DEFAULTS}')();
const markets=initialMarkets();
const now=Date.parse('2026-12-28T03:00:00Z');
const run=(id,opts={})=>estimate(markets.find(m=>m.id===id),{...DEFAULTS,...opts},now);
const near=(a,b)=>assert.ok(Math.abs(a-b)<.01, [a,b].join(' vs '));
near(run('usd3').earned,1648.35);
near(run('usd3',{held:20000}).net,177.69);
near(run('llama').base,133.782);
near(run('curve').base,10000*.1266*30/365);
near(run('fixed').net,10000*(1.15**(30/365)-1));
near(run('collateral').net,10000*(1.11**(30/365)-1));
near(run('lp-USD3-2027-03-25').earned,0);
near(run('yt-USD3-2027-07-15',{days:365}).loss,10000);
near(run('yt-USD3-2027-07-15').ytFee,59.94);
for(const {id} of markets){
  const r=run(id);
  near(r.net,r.cash+r.addedValue);
  near(run(id,{fdv:0}).net,r.cash);
  if(r.days)near(r.annual,r.rewardApr+r.cashApr);
}
console.log('Passed',markets.length,'markets');
