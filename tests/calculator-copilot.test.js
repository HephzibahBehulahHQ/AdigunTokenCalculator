import {test} from 'node:test';import assert from 'node:assert/strict';import {calculatorTask} from '../src/calculator-copilot.js';
const tools=[{key:'math',names:['Math']},{key:'token',names:['Token counter']}];
test('calculator copilot plans local native calculator actions, not cloud answers',()=>{
 assert.deepEqual(calculatorTask('calculate 12 / 3',tools),{type:'calculate',tool:'math',fields:{a:'12',b:'3',op:'divide'}});
 assert.equal(calculatorTask('open Token counter',tools).tool,'token');assert.equal(calculatorTask('count tokens hello world',tools).fields.text,'hello world');assert.equal(calculatorTask('read this result',tools).type,'read-result');
});
test('calculator copilot rejects unknown tools and executable payloads',()=>{
 assert.equal(calculatorTask('calculate system {"exec":"delete"}',tools).type,'error');assert.equal(calculatorTask('run javascript:alert(1)',tools),null);assert.equal(calculatorTask('save my account password',tools),null);
});
