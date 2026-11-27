const {test}=require('node:test');
const assert=require('node:assert/strict');
const dbPath=require.resolve('../src/database/prisma');
require.cache[dbPath]={id:dbPath,filename:dbPath,loaded:true,exports:{prisma:{}}};
test('direct cart API service rejects demo medicines before any cart write',async()=>{
 const {prisma}=require('../src/database/prisma');
 prisma.customer={findUnique:async()=>({id:'customer'})};
 prisma.user={findUnique:async()=>({preferredCurrency:'INR'})};
 prisma.medicine={findUnique:async()=>({status:'DRAFT',isActive:false,meta:{dataset:{synthetic:true}}})};
 prisma.cartItem={findFirst:()=>assert.fail('demo stock reached cart lookup'),create:()=>assert.fail('demo cart write')};
 const cart=require('../src/modules/cart/cart.service');
 await assert.rejects(cart.addItem('test-user',{medicineId:'demo-id'}),/not available for purchase/);
});
