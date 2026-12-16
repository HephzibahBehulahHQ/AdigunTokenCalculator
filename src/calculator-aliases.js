// Preserve previous links while exposing one canonical form per equivalent input/output contract.
export const calculatorAliases=Object.freeze({'fundamentals-resistive-loss':'fundamentals-ohm-voltage','engineering-plus-dc-power':'fundamentals-ohm-resistance'});
export const canonicalCalculatorKey=key=>Object.hasOwn(calculatorAliases,key)?calculatorAliases[key]:key;
