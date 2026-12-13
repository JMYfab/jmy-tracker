const baseUrl=window.JMY_SUPABASE_URL,publicKey=window.JMY_SUPABASE_PUBLISHABLE_KEY,lookupMessage=document.querySelector('#message'),lookupResult=document.querySelector('#result');
const put=(selector,value)=>{document.querySelector(selector).textContent=value||'—'};
function showLookupMessage(text){lookupResult.hidden=true;lookupMessage.textContent=text;lookupMessage.hidden=false}
function showLookupResult(order){
 lookupMessage.hidden=true;put('#result-order-number',order.order_number);put('#result-fulfillment-date',new Date(`${order.shipping_date}T00:00:00`).toLocaleDateString());
 const badge=document.querySelector('#status-badge');badge.textContent=`Status: ${order.status}`;badge.className=`status-badge ${order.status.toLowerCase().replaceAll(/[^a-z0-9]+/g,'-')}`;
 const row=document.querySelector('#tracking-row'),trackingLabel=document.querySelector('#tracking-label'),link=document.querySelector('#tracking-link'),deliveryMethod=document.querySelector('#delivery-method'),shipped=order.status==='Shipped',hasTracking=Boolean(shipped&&order.tracking_number&&!order.pickup_from_organization),localDelivery=Boolean(shipped&&order.pickup_from_organization);row.hidden=!(hasTracking||localDelivery);deliveryMethod.textContent='';
 if(hasTracking){const carrier=order.shipping_carrier||'UPS',urls={UPS:`https://www.ups.com/track?loc=en_US&tracknum=${encodeURIComponent(order.tracking_number)}`,USPS:`https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(order.tracking_number)}`};trackingLabel.textContent='Shipping method';link.textContent=`${carrier} (${order.tracking_number})`;link.href=urls[carrier]||urls.UPS;link.hidden=false}else{link.removeAttribute('href');link.textContent='';link.hidden=true;if(localDelivery){trackingLabel.textContent='Delivery method';deliveryMethod.textContent='Delivered to Organization'}}
 const label=document.querySelector('#fulfillment-label');
 if(order.pickup_from_organization){
  if(order.status==='Shipped'){label.textContent='Delivery date';put('#status-note','Your order has been delivered to your organization’s designated contact. This private link automatically closes 60 days after completion.')}
  else{label.textContent='Estimated shipping date';put('#status-note','Your order will be delivered to your organization’s designated contact. If the estimated shipping date changes, we will contact you with an update.')}
 }
 else if(order.status==='Shipped'){label.textContent='Shipped date';put('#status-note',hasTracking?`Your order has shipped. Select the ${order.shipping_carrier||'carrier'} tracking number above for the latest delivery information. This private link automatically closes 60 days after completion.`:'Your order has shipped. This private link automatically closes 60 days after completion.')}
 else{const nonShipping=['Working on Quote','Needs Design','Waiting on Customer','In the Works','Item on Backorder'].includes(order.status);label.textContent=nonShipping?'Due date':'Estimated shipping date';const notes={'Processing Order':'We are processing your order.','Materials/Apparel On Order':'The materials or apparel for your order have been ordered.','In Production':'Your order is currently in production.','Waiting for Customer':'We are waiting for information or approval from you.','Item on Backorder':'An item needed for your order is currently on backorder.','Packaging/Shipping':'Your order is being packaged and prepared for shipping.','Working on Quote':'We are actively preparing your quote.','Needs Design':'Your quote is currently in the design stage.','In the Works':'Your requested task is in the works.'};put('#status-note',notes[order.status]||'Your request is moving forward.')}
 lookupResult.hidden=false
}
async function openPrivateOrderLink(){
 if(new URLSearchParams(location.hash.slice(1)).has('rewards'))return;
 const accessToken=new URLSearchParams(location.hash.slice(1)).get('access')||'';
 if(location.hash)history.replaceState(null,'',`${location.pathname}${location.search}`);
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(accessToken))return showLookupMessage('Use the private tracker link in your JMY Fabrication email to open your order.');
 showLookupMessage('Opening your order…');
 try{
  const response=await fetch(`${baseUrl}/rest/v1/rpc/lookup_order_by_access_token`,{method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json'},body:JSON.stringify({p_access_token:accessToken})}),data=await response.json();
  if(!response.ok||!data?.length)return showLookupMessage('This private order link is not valid. Contact JMY Fabrication for a replacement link.');
  showLookupResult(data[0]);
 }catch{showLookupMessage('Unable to open the private order link. Please try again shortly or contact JMY Fabrication.')}
}
openPrivateOrderLink();
