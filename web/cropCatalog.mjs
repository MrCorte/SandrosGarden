export const CROP_CATALOG = [
  crop("tomato", "Pomodoro", "Solanacee", 35, 55, 600, 21_600, "Vuole umidita regolare, evitando sbalzi tra secco e zuppo."),
  crop("lettuce", "Lattuga", "Foglia", 45, 65, 420, 14_400, "Sensibile allo stress idrico; mantenere il terreno abbastanza costante."),
  crop("zucchini", "Zucchina", "Cucurbitacee", 40, 60, 600, 18_000, "Gradisce umidita costante durante crescita e produzione."),
  crop("pepper", "Peperone", "Solanacee", 38, 58, 600, 21_600, "Preferisce irrigazione uniforme durante fioritura e allegagione."),
  crop("eggplant", "Melanzana", "Solanacee", 38, 58, 600, 21_600, "Richiede umidita regolare, simile a pomodoro e peperone."),
  crop("cucumber", "Cetriolo", "Cucurbitacee", 42, 62, 600, 18_000, "Ha bisogno di umidita costante, soprattutto in produzione."),
  crop("basil", "Basilico", "Aromatiche", 40, 60, 360, 14_400, "Preferisce terreno leggermente umido, non fradicio."),
  crop("parsley", "Prezzemolo", "Aromatiche", 38, 58, 360, 14_400, "Mantiene qualita migliore con umidita moderata e costante."),
  crop("rosemary", "Rosmarino", "Aromatiche", 20, 35, 300, 28_800, "Tollera piu secco; evitare ristagno."),
  crop("sage", "Salvia", "Aromatiche", 22, 38, 300, 28_800, "Preferisce asciugare leggermente tra irrigazioni."),
  crop("strawberry", "Fragola", "Frutti piccoli", 40, 60, 480, 18_000, "Gradisce umidita regolare durante fioritura e fruttificazione."),
  crop("bean", "Fagiolo", "Legumi", 35, 55, 480, 21_600, "Evitare stress idrico durante fioritura e formazione baccelli."),
  crop("pea", "Pisello", "Legumi", 38, 58, 420, 18_000, "Preferisce terreno fresco e umidita regolare."),
  crop("onion", "Cipolla", "Bulbi", 28, 45, 360, 28_800, "Richiede meno acqua dopo attecchimento; evitare eccessi."),
  crop("garlic", "Aglio", "Bulbi", 25, 42, 360, 28_800, "Moderato; evitare ristagno vicino ai bulbi."),
  crop("carrot", "Carota", "Radici", 35, 55, 420, 21_600, "Terreno regolare aiuta sviluppo uniforme della radice."),
  crop("potato", "Patata", "Tuberi", 38, 58, 600, 21_600, "Importante durante formazione tuberi; evitare terreno saturo."),
  crop("spinach", "Spinacio", "Foglia", 45, 65, 420, 14_400, "Sensibile allo stress idrico come molte colture a foglia."),
  crop("chard", "Bietola", "Foglia", 42, 62, 420, 14_400, "Gradisce umidita costante per foglie tenere."),
  crop("cabbage", "Cavolo", "Brassicacee", 42, 62, 540, 18_000, "Richiede acqua regolare durante formazione della testa."),
  crop("fennel", "Finocchio", "Bulbi", 40, 60, 480, 18_000, "Stress idrico puo peggiorare sviluppo e qualita del grumolo."),
  crop("radish", "Ravanello", "Radici", 40, 60, 300, 14_400, "Ciclo breve; mantenere umidita costante per radici tenere.")
];

export function findCrop(cropId) {
  return CROP_CATALOG.find((crop) => crop.id === cropId) ?? null;
}

function crop(id, name, category, minMoisture, targetMoisture, maxWateringSeconds, cooldownSeconds, notes) {
  return {
    id,
    name,
    category,
    minMoisture,
    targetMoisture,
    maxWateringSeconds,
    cooldownSeconds,
    notes
  };
}
