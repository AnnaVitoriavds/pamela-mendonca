// Rodar: node tests/rules.test.js
const a = require('assert'); const { calc, cardFee, sinal, dateOk, minDate } = require('../js/data.js');
a.strictEqual(calc('bolo',{size:0}).cents, 8500);
a.strictEqual(calc('bolo',{size:6}).cents, 42500);
a.strictEqual(calc('brigadeiro',{pacote:1,sabores:['a','b']}).cents, 11000);
a.ok(calc('brigadeiro',{pacote:2,sabores:['a','b']}).error);           // 100 un exige 4 sabores
a.ok(calc('bombom',{pacote:0,sabores:[]}).error);                       // 25 un exige 1 sabor
a.strictEqual(calc('bombom',{pacote:2,sabores:[1,2,3,4]}).cents, 30000);
a.ok(calc('cupcake',{tipo:0,qty:9}).error);                             // mínimo 10
a.strictEqual(calc('cupcake',{tipo:1,qty:10}).cents, 8000);
a.ok(calc('brownie',{cat:'tradicionais',qty:24}).error);                // mínimo 25
a.strictEqual(calc('brownie',{cat:'tradicionais',qty:25}).cents, 8000);
a.strictEqual(calc('brownie',{cat:'especiais',qty:25}).cents, 10000);
a.strictEqual(calc('bento',{adic:[]}).cents, 6000);
a.strictEqual(calc('bento',{adic:[0,4]}).cents, 6000+600+900);
[[0,17000,20500],[1,29500,33000],[2,54000,58000]].forEach(([k,s,c])=>{
  a.strictEqual(calc('kit',{kit:k,topo:false}).cents, s); a.strictEqual(calc('kit',{kit:k,topo:true}).cents, c); });
a.strictEqual(calc('presente',{}).cents, null);                         // sob orçamento
a.strictEqual(cardFee(10000), 10500); a.strictEqual(sinal(10001), 5001);
const hoje = new Date('2026-12-11T10:00:00');
a.strictEqual(minDate(hoje), '2026-12-14');
a.ok(!dateOk('2026-12-13', [], hoje)); a.ok(dateOk('2026-12-14', [], hoje)); a.ok(!dateOk('2026-12-14',['2026-12-14'],hoje));
console.log('Todas as regras comerciais passaram ✔');
