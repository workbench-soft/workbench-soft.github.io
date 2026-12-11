import type en from './en.ts';

export default {
  invalid: 'Velg gyldige, ulike deler for denne handlingen.',
  locked: 'En valgt del er låst, mangler eller er endret. Se over utvalget og prøv igjen.',
  incompatible: 'Utvalget har koblinger som ikke passer sammen.',
  duplicate: 'Utvalget har dupliserte koblinger.',
  wires: 'Duplisering av utvalget overskrider budsjettet for signalledninger.',
  hoses: 'Duplisering av utvalget overskrider budsjettet for luftslanger.',
  springs: 'Duplisering av utvalget overskrider budsjettet for fjærer.',
  joints: 'Duplisering av utvalget overskrider budsjettet for stive skjøter.',
  drives: 'Duplisering av utvalget overskrider budsjettet for drivkoblinger.',
  ropes: 'Duplisering av utvalget overskrider budsjettet for tau.',
} satisfies typeof en;
