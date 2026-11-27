// Starter list: [name, type, bottle size (oz or "keg"), servings per unit]
// Type names and servings per unit.
export const TYPES: Record<string, { servings: number; unit: string }> = {
  Vodka: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  Whiskey: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  Bourbon: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  Rum: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  Gin: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  Tequila: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  Liqueur: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  "Beer Keg": { servings: 124, unit: "half barrel, 16 oz pour" },
  "Bottle Beer": { servings: 1, unit: "each" },
  "Wine - Red": { servings: 5, unit: "750 ml bottle, 5 oz pour" },
  "Wine - White": { servings: 5, unit: "750 ml bottle, 5 oz pour" },
  "Wine - Sparkling": { servings: 5, unit: "750 ml bottle, 5 oz pour" },
  Scotch: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  Brandy: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  Cognac: { servings: 17, unit: "1 L bottle, 1.5 oz pour" },
  Mixer: { servings: 1, unit: "each" },
};
export const STARTER: [string, string][] = [
  ["Tito's Handmade Vodka", "Vodka"], ["Absolut Vodka", "Vodka"], ["Grey Goose", "Vodka"], ["Ketel One", "Vodka"], ["Smirnoff", "Vodka"], ["Svedka", "Vodka"],
  ["Jameson Irish Whiskey", "Whiskey"], ["Crown Royal", "Whiskey"], ["Jack Daniel's", "Whiskey"], ["Bulleit Rye", "Whiskey"], ["Dewar's White Label", "Whiskey"], ["Johnnie Walker Black", "Whiskey"],
  ["Maker's Mark", "Bourbon"], ["Jim Beam", "Bourbon"], ["Woodford Reserve", "Bourbon"], ["Buffalo Trace", "Bourbon"], ["Four Roses", "Bourbon"], ["Knob Creek", "Bourbon"],
  ["Bacardi Superior", "Rum"], ["Captain Morgan Spiced", "Rum"], ["Malibu Coconut", "Rum"], ["Mount Gay", "Rum"], ["Kraken Black Spiced", "Rum"],
  ["Tanqueray", "Gin"], ["Bombay Sapphire", "Gin"], ["Beefeater", "Gin"], ["Hendrick's", "Gin"],
  ["Patron Silver", "Tequila"], ["Don Julio Blanco", "Tequila"], ["Casamigos Blanco", "Tequila"], ["Jose Cuervo Gold", "Tequila"], ["Espolon Blanco", "Tequila"],
  ["Baileys Irish Cream", "Liqueur"], ["Kahlua", "Liqueur"], ["Triple Sec", "Liqueur"], ["Cointreau", "Liqueur"], ["Amaretto Disaronno", "Liqueur"], ["Jagermeister", "Liqueur"], ["Fireball Cinnamon", "Liqueur"], ["Aperol", "Liqueur"], ["Campari", "Liqueur"], ["Dry Vermouth", "Liqueur"], ["Sweet Vermouth", "Liqueur"],
  ["Coors Light Keg", "Beer Keg"], ["Bud Light Keg", "Beer Keg"], ["Miller Lite Keg", "Beer Keg"], ["Modelo Especial Keg", "Beer Keg"], ["Stella Artois Keg", "Beer Keg"], ["Local IPA Keg", "Beer Keg"],
  ["Corona Extra", "Bottle Beer"], ["Heineken", "Bottle Beer"], ["Budweiser", "Bottle Beer"], ["Michelob Ultra", "Bottle Beer"], ["Blue Moon", "Bottle Beer"], ["White Claw", "Bottle Beer"],
  ["House Cabernet Sauvignon", "Wine - Red"], ["House Pinot Noir", "Wine - Red"], ["House Merlot", "Wine - Red"],
  ["House Chardonnay", "Wine - White"], ["House Pinot Grigio", "Wine - White"], ["House Sauvignon Blanc", "Wine - White"],
  ["House Prosecco", "Wine - Sparkling"],
];
