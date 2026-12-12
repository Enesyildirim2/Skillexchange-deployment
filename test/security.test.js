const {test}=require('node:test'),assert=require('node:assert/strict');const {hashPassword,verifyPassword,digest,validPassword}=require('../Database/security');
test('password hashes are salted and verify',()=>{const p='long-test-password';const h=hashPassword(p);assert.notEqual(h,hashPassword(p));assert.ok(verifyPassword(p,h));assert.ok(!verifyPassword('wrong-password',h));assert.ok(!verifyPassword(p,null));});
test('password limits and token digest',()=>{assert.ok(!validPassword('short'));assert.ok(validPassword('long-test-password'));assert.ok(!validPassword('x'.repeat(129)));assert.equal(digest('abc').length,64);});

test('malformed stored password hash is rejected',()=>{assert.equal(verifyPassword('long-test-password','salt:'+ 'z'.repeat(128)),false);});
