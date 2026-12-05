import test from 'node:test';
import assert from 'node:assert/strict';
import {createDeliveryHmlBackend} from './backend.mjs';
const setup=fixture=>createDeliveryHmlBackend({mode:'simulation_only',loadOrder:async()=>fixture,client:{submit:async x=>x}});
test('snapshot sintético, autorização, valores de servidor e bloqueios',async()=>{
const fixture={order:{id:'hml-order',customer_user_id:'hml-customer',merchant_id:'hml-merchant',status:'delivered',payment_method:'pix',fulfillment_type:'delivery',total:'35.00',courier_earnings:'5.00'},job:{order_id:'hml-order',merchant_id:'hml-merchant',courier_id:'hml-courier',status:'delivered'}};
const submit=setup(fixture);
const out=await submit({actorId:'hml-customer',orderId:'hml-order',totalCents:1});
assert.equal(out.totalCents,3500);assert.deepEqual(out.recipients.map(x=>x.grossCents),[3000,500]);assert.equal(out.feeCents,0);
await assert.rejects(submit({actorId:'hml-other',orderId:'hml-order'}));
await assert.rejects(setup({...fixture,job:{...fixture.job,merchant_id:'hml-other'}})({actorId:'hml-customer',orderId:'hml-order'}));
await assert.rejects(setup({...fixture,order:{...fixture.order,courier_earnings:'36.00'}})({actorId:'hml-customer',orderId:'hml-order'}));
await assert.rejects(setup({...fixture,order:{...fixture.order,total:'35.001'}})({actorId:'hml-customer',orderId:'hml-order'}));
assert.throws(()=>createDeliveryHmlBackend({mode:'production',loadOrder:async()=>fixture,client:{submit:async x=>x}}));
});

test('consulta vinculada ao snapshot autorizado e sem ID arbitrário',async()=>{
 const fixture={order:{id:'hml-order',customer_user_id:'hml-customer',merchant_id:'hml-merchant',status:'delivered',payment_method:'pix',fulfillment_type:'delivery',total:'35.00',courier_earnings:'5.00'},job:{order_id:'hml-order',merchant_id:'hml-merchant',courier_id:'hml-courier',status:'delivered'}};
 let calls=0;const client={submit:async()=>({operation:{id:'hml-operation',reference:'hml-ref'}}),inspect:async id=>{calls++;assert.equal(id,'hml-operation');return {reference:'hml-ref',custody:false};}};
 const submit=createDeliveryHmlBackend({mode:'simulation_only',loadOrder:async()=>fixture,client});
 const input={actorId:'hml-customer',orderId:'hml-order',operationId:'hml-other'};
 assert.equal((await submit.inspect(input)).custody,false);await assert.rejects(submit.inspect({...input,actorId:'hml-other'}));assert.equal(calls,1);
});
