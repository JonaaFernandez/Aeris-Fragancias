const TELEFONO_DEFAULT = "5492494246373";

// Soporte para links compartidos por vendedor (ej: ?v=marcos o ?v=jona)
const VENDEDORES_CONFIG = {
  jona: { nombre: "Jona", telefono: "5492494246373" },
  marcos: { nombre: "Marcos", telefono: "5492494246373" },
  adrian: { nombre: "Adrián", telefono: "5492494246373" }
};

function obtenerContextoVendedor() {
  const params = new URLSearchParams(window.location.search);
  const vParam = (params.get("v") || sessionStorage.getItem("aeris_vendedor") || "").toLowerCase().trim();
  if (vParam && VENDEDORES_CONFIG[vParam]) {
    sessionStorage.setItem("aeris_vendedor", vParam);
    return { clave: vParam, ...VENDEDORES_CONFIG[vParam] };
  }
  if (vParam) {
    sessionStorage.setItem("aeris_vendedor", vParam);
    return { clave: vParam, nombre: vParam.charAt(0).toUpperCase() + vParam.slice(1), telefono: TELEFONO_DEFAULT };
  }
  return { clave: "", nombre: "", telefono: TELEFONO_DEFAULT };
}

const catalogoRespaldoHombre = [
  { "archivo": "Acqua Di Ydo Men X 100Ml.jpg", "nombre": "Acqua Di Ydo Men X 100Ml", "inspiracion": "Acqua Di Giò - Armani", "familia": "🍋 Fresco • 🌊 Acuático", "notas": "Bergamota, limón, notas marinas, jazmín y cedro.", "precio": "$38.400" },
  { "archivo": "Adan Le Parfum X 130Ml.jpg", "nombre": "Adan Le Parfum X 130Ml", "inspiracion": "Le Beau Le Parfum - Jean Paul Gaultier", "familia": "🕌 Oriental • 🌳 Amaderado", "notas": "Cardamomo, ámbar y maderas.", "precio": "$47.200" },
  { "archivo": "Adventure x 120 ml.jpg", "nombre": "Adventure x 120 ml", "inspiracion": "Aventus - Creed", "familia": "🌳 Amaderado • 🍓 Frutal", "notas": "Piña, bergamota, grosellas negras, manzana, abedul, pachulí, jazmín, almizcle, musgo de roble y ámbar gris.", "precio": "$54.800" },
  { "archivo": "Arab - Clayton X 120Ml.jpg", "nombre": "Arab - Clayton X 120Ml", "inspiracion": "Layton - Parfums de Marly", "familia": "🌳 Amaderado • 🍋 Fresco", "notas": "Manzana, lavanda, mandarina, violeta, jazmín, vainilla, cardamomo, sándalo, pimienta y madera.", "precio": "$52.400" },
  { "archivo": "Arab - Gold Oud X 100Ml.jpg", "nombre": "Arab - Gold Oud X 100Ml", "inspiracion": "Amber Oud Gold Edition - Al Haramain", "familia": "🕌 Oriental • 🍬 Dulce", "notas": "Bergamota, melón, piña, ámbar, almizcle, vainilla y notas amaderadas.", "precio": "$49.800" },
  { "archivo": "Arab - Great Oud X 100Ml.jpg", "nombre": "Arab - Great Oud X 100Ml", "inspiracion": "Oud Is Great - Zimaya / Oud For Greatness - Initio", "familia": "🕌 Oriental • 🌳 Amaderado", "notas": "Azafrán, nuez moscada, lavanda, madera de oud, pachulí y almizcle.", "precio": "$49.800" },
  { "archivo": "Arab - Haltair X 120Ml.jpg", "nombre": "Arab - Haltair X 120Ml", "inspiracion": "Althaïr - Parfums de Marly", "familia": "🕌 Oriental • 🍬 Dulce", "notas": "Canela, cardamomo, flor de azahar, bergamota, vainilla bourbon, praliné, almizcle, madera de gaiac, haba tonka.", "precio": "$52.400" },
  { "archivo": "Kuniak x100 ml.jpeg", "nombre": "Arab - Kuniak X 100Ml", "inspiracion": "Khamrah - Lattafa", "familia": "🕌 Oriental • 🍬 Dulce", "notas": "Coñac, canela, haba tonka, roble, praliné, vainilla y sándalo.", "precio": "$55.400" },
  { "archivo": "Arab - Sheik X 100Ml.jpg", "nombre": "Arab - Sheik X 100Ml", "inspiracion": "Asad - Lattafa", "familia": "🕌 Oriental • 🌶️ Especiado", "notas": "Pimienta negra, tabaco, piña, pachulí, café, vainilla, ámbar, madera, benjuí y ládano.", "precio": "$62.400" },
  { "archivo": "Arab - The Nights Beast Intense X 100Ml.jpg", "nombre": "Arab - The Nights Beast Intense X 100Ml", "inspiracion": "Club de Nuit Intense Man - Armaf", "familia": "🌳 Amaderado • 🕌 Oriental", "notas": "Piña, bergamota, grosellas negras, manzana, abedul, jazmín, rosa, almizcle, ámbar, pachulí y vainilla.", "precio": "$54.800" },
  { "archivo": "Black Yd L'elixir X 100Ml.jpg", "nombre": "Black Yd L'elixir X 100Ml", "inspiracion": "Black XS L'Excès - Paco Rabanne", "familia": "🌳 Amaderado • 🌶️ Especiado", "notas": "Limón de Calabria, salvia, praliné, cardamomo negro y ámbar.", "precio": "$43.800" },
  { "archivo": "Cologne Green x 100 ml.jpg", "nombre": "Cologne Green x 100 ml", "inspiracion": "Polo Green - Ralph Lauren", "familia": "🌳 Amaderado • 🌿 Aromático", "notas": "Pino, albahaca, bergamota, cuero, tabaco, musgo de roble, pachulí y vetiver.", "precio": "$32.400" },
  { "archivo": "Cologne Orange x 100 ml.jpg", "nombre": "Cologne Orange x 100 ml", "inspiracion": "Terre d'Hermès / Acqua di Parma Colonia", "familia": "🍋 Cítrico • 🌳 Amaderado", "notas": "Naranja amarga, bergamota, pomelo, pimienta, vetiver, cedro y pachulí.", "precio": "$32.400" },
  { "archivo": "Born In Roma Intense x 100 ml.jpg", "nombre": "Born In Roma Intense x 100 ml", "inspiracion": "Born in Roma Uomo Intense - Valentino", "familia": "🕌 Oriental • 🍬 Dulce", "notas": "Vainilla bourbon, lavanda y vetiver ahumado.", "precio": "$54.800" },
  { "archivo": "Dorgeval Code Men x 100 ml.jpeg", "nombre": "D'orgeval Code Men X 100Ml", "inspiracion": "Armani Code - Giorgio Armani", "familia": "🕌 Oriental • 🌶️ Especiado", "notas": "Limón, bergamota, anís estrellado, flor del olivo, madera de gaiac, cuero, tabaco y haba tonka.", "precio": "$42.000" },
  { "archivo": "G. Millionaire Money X 100Ml.jpg", "nombre": "G. Millionaire Money X 100Ml", "inspiracion": "One Million Intense - Paco Rabanne", "familia": "🌶️ Especiado • 🕌 Oriental", "notas": "Naranja sanguina, pimienta negra, canela, sándalo y haba tonka.", "precio": "$43.200" },
  { "archivo": "G. Millionaire Prive X 100Ml.jpg", "nombre": "G. Millionaire Prive X 100Ml", "inspiracion": "One Million Privé - Paco Rabanne", "familia": "🍬 Dulce • 🌳 Amaderado", "notas": "Canela, tabaco y pachulí.", "precio": "$47.800" },
  { "archivo": "Good Boy Parfum X 100Ml.jpg", "nombre": "Good Boy Parfum X 100Ml", "inspiracion": "Bad Boy Parfums - Carolina Herrera", "familia": "🌶️ Especiado • 🌳 Amaderado", "notas": "Pimienta, cacao y haba tonka.", "precio": "$48.400" },
  { "archivo": "Good Boy X 100Ml.jpg", "nombre": "Good Boy X 100Ml", "inspiracion": "Bad Boy Parfums - Carolina Herrera", "familia": "🌶️ Especiado • 🌳 Amaderado", "notas": "Pimienta, cacao y haba tonka.", "precio": "$48.400" },
  { "archivo": "Grand Victorious X 100Ml.jpg", "nombre": "Grand Victorious X 100Ml", "inspiracion": "Invictus Gold - Paco Rabanne", "familia": "🌳 Amaderado • 🍋 Fresco", "notas": "Pomelo, notas marinas, laurel, madera de gaiac y ámbar gris.", "precio": "$42.400" },
  { "archivo": "Horse Blue x 90 ml.jpg", "nombre": "Horse Blue x 90 ml", "inspiracion": "Polo Blue - Ralph Lauren", "familia": "🌊 Acuático • 🌿 Aromático", "notas": "Melón, pepino, mandarina, albahaca, salvia, gamuza, notas amaderadas y almizcle.", "precio": "$39.400" },
  { "archivo": "Horse Red x 90 ml.jpg", "nombre": "Horse Red x 90 ml", "inspiracion": "Polo Red - Ralph Lauren", "familia": "🌳 Amaderado • 🌶️ Especiado", "notas": "Arándano rojo, pomelo, limón italiano, azafrán, salvia, café, ámbar y notas amaderadas.", "precio": "$35.400" },
  { "archivo": "Jenko Homme x 100 ml.jpg", "nombre": "Jenko Homme x 100 ml", "inspiracion": "Kenzo Homme - Kenzo", "familia": "🌊 Acuático • 🌳 Amaderado", "notas": "Notas marinas, salvia, bergamota, pino, nuez moscada, cedro, sándalo y vetiver.", "precio": "$42.000" },
  { "archivo": "Luomo Dark x 100 ml.jpg", "nombre": "L'uomo Dark x 100 ml", "inspiracion": "Ultra Male - Jean Paul Gaultier", "familia": "🕌 Oriental • 🍬 Dulce", "notas": "Pera, lavanda, menta, bergamota, canela, salvia, vainilla negra, ámbar y cedro.", "precio": "$58.600" },
  { "archivo": "Luomo Elixir X 100Ml.jpg", "nombre": "Luomo Elixir X 100Ml", "inspiracion": "Le Male Elixir - Jean Paul Gaultier", "familia": "🕌 Oriental • 🍬 Dulce • 🌿 Aromático", "notas": "Lavanda, menta, vainilla, benjuí, haba tonka, miel y tabaco.", "precio": "$64.000" },
  { "archivo": "Naxus X 100Ml.jpg", "nombre": "Naxus X 100Ml", "inspiracion": "Naxos - Xerjoff", "familia": "🌳 Amaderado • 🍋 Fresco", "notas": "Pomelo, vetiver y cedro.", "precio": "$52.200" },
  { "archivo": "Optimus X 100Ml.jpg", "nombre": "Optimus X 100Ml", "inspiracion": "Phantom - Paco Rabanne", "familia": "🍋 Fresco • 🌿 Aromático", "notas": "Cítricos, lavanda y vetiver.", "precio": "$56.200" },
  { "archivo": "Orchidee Noir X 100Ml.jpg", "nombre": "Orchidee Noir X 100Ml", "inspiracion": "Black Orchid - Tom Ford", "familia": "🕌 Oriental • 🌸 Floral", "notas": "Orquídea negra, vainilla y chocolate.", "precio": "$35.400" },
  { "archivo": "Parismania Pour Homme X 100Ml.jpg", "nombre": "Parismania Pour Homme X 100Ml", "inspiracion": "Scandal Pour Homme - Jean Paul Gaultier", "familia": "🕌 Oriental • 🌳 Amaderado", "notas": "Mandarina, esclarea, caramelo, haba tonka y vetiver.", "precio": "$43.800" },
  { "archivo": "Pure Herbal x 100 ml.jpg", "nombre": "Pure Herbal X 100Ml", "inspiracion": "Erba Pura", "familia": "🍓 Frutal • 🍋 Fresco • 🤍 Almizcle", "notas": "Naranja siciliana, limón, bergamota, frutas del mediterráneo, almizcle blanco, vainilla y ámbar.", "precio": "$57.000" },
  { "archivo": "Pure Yd X 100Ml.jpg", "nombre": "Pure Yd X 100Ml", "inspiracion": "Pure XS - Paco Rabanne", "familia": "🌶️ Especiado • 🍬 Dulce", "notas": "Jengibre, tomillo, vainilla, canela, cuero y mirra.", "precio": "$39.600" },
  { "archivo": "Quantium Black X 100Ml.jpg", "nombre": "Quantium Black X 100Ml", "inspiracion": "Black Opium - Yves Saint Laurent", "familia": "🍬 Dulce • 🕌 Oriental", "notas": "Vainilla, café y flores exóticas.", "precio": "$43.800" },
  { "archivo": "Turin 24 x 120 ml.jpg", "nombre": "Turin 24 x 120 ml", "inspiracion": "Torino 21 / Torino 22 - Xerjoff", "familia": "🌿 Aromático • 🍋 Fresco", "notas": "Menta, limón, albahaca, tomillo, grosellas negras, romero, lavanda y almizcle.", "precio": "$66.000" },
  { "archivo": "Victorious Aqua x 100 ml.jpg", "nombre": "Victorious Aqua x 100 ml", "inspiracion": "Invictus Aqua - Paco Rabanne", "familia": "🌊 Acuático • 🌳 Amaderado", "notas": "Pomelo, yuzu, pimienta rosa, agua de mar, hojas de violeta, ámbar gris y madera de gaiac.", "precio": "$47.000" },
  { "archivo": "Victorious V X 100Ml.jpg", "nombre": "Victorious V X 100Ml", "inspiracion": "Invictus Victory - Paco Rabanne", "familia": "🕌 Oriental • 🍋 Fresco", "notas": "Limón, pimienta rosa, lavanda, incienso, haba tonka y vainilla.", "precio": "$42.400" },
  { "archivo": "Wildest Elixir X 100Ml.jpg", "nombre": "Wildest Elixir X 100Ml", "inspiracion": "Sauvage Elixir - Dior", "familia": "🌶️ Especiado • 🌳 Amaderado", "notas": "Canela, nuez moscada, cardamomo, lavanda, regaliz y sándalo.", "precio": "$40.000" },
  { "archivo": "Wildest X 100Ml.jpg", "nombre": "Wildest X 100Ml", "inspiracion": "Sauvage - Dior", "familia": "🌳 Amaderado • 🌶️ Especiado", "notas": "Pimienta, bergamota y maderas secas.", "precio": "$40.000" },
  { "archivo": "Xavier rouge x 100 ml.jpeg", "nombre": "Xavier Rouge X 100Ml", "inspiracion": "Xeryus Rouge - Givenchy", "familia": "🕌 Oriental • 🌸 Floral • 🌳 Amaderado", "notas": "Azafrán, jazmín, madera de ámbar, ámbar gris, resina de abeto y cedro.", "precio": "$35.000" },
  { "archivo": "Yd One X 100Ml.jpg", "nombre": "Yd One X 100Ml", "inspiracion": "CK One - Calvin Klein", "familia": "🌳 Amaderado • 🍋 Fresco", "notas": "Cítricos, maderas y almizcle.", "precio": "$40.200" },
  { "archivo": "Yd12 Vip Black Men X 110Ml.jpg", "nombre": "Yd12 Vip Black Men X 110Ml", "inspiracion": "212 VIP Black Men - Carolina Herrera", "familia": "🍬 Dulce • 🌶️ Especiado", "notas": "Absenta, vainilla y cuero.", "precio": "$47.800" }
];

const catalogoRespaldoMujer = [
  { "archivo": "Arab - Amira Tous X 100Ml.jpg", "nombre": "Arab - Amira Tous X 100Ml", "inspiracion": "Yara Tous - Lattafa", "familia": "🌸 Floral • 🍋 Fresco", "notas": "Mango, coco, maracuyá, jazmín, flor de azahar, vainilla, almizcle y cachemira.", "precio": "$62.400" },
  { "archivo": "Arab - Amira X 100Ml.jpg", "nombre": "Arab - Amira X 100Ml", "inspiracion": "Yara - Lattafa", "familia": "🕌 Oriental • 🍬 Dulce", "notas": "Flores blancas, vainilla y un toque frutal.", "precio": "$62.400" },
  { "archivo": "Arab - Candy X 100Ml.jpg", "nombre": "Arab - Candy X 100Ml", "inspiracion": "Yara Candy - Lattafa", "familia": "🍬 Dulce • 🍓 Frutal", "notas": "Grosellas negras, mandarina verde, fresa, gardenia, vainilla, almizcle, ámbar y sándalo.", "precio": "$49.800" },
  { "archivo": "Arab - Dalilah X 100Ml.jpg", "nombre": "Arab - Dalilah X 100Ml", "inspiracion": "Delina - Parfums de Marly", "familia": "🕌 Oriental • 🌸 Floral", "notas": "Bergamota, nuez moscada, rosa turca, peonía, vainilla, musk, cedro, incienso y vetiver.", "precio": "$52.400" },
  { "archivo": "Athenea X 100Ml.jpg", "nombre": "Athenea X 100Ml", "inspiracion": "Olympea - Paco Rabanne", "familia": "🌸 Floral • 🌳 Amaderado", "notas": "Flores blancas, sándalo y vainilla.", "precio": "$47.800" },
  { "archivo": "Bad Girl x 100 ml.jpg", "nombre": "Bad Girl x 100 ml", "inspiracion": "Good Girl - Carolina Herrera", "familia": "🕌 Oriental • 🌸 Floral", "notas": "Almendra, café, bergamota, nardos, jazmín sambac, haba tonka, cacao, vainilla y sándalo.", "precio": "$47.200" },
  { "archivo": "Baiser D'amour X 90Ml.jpg", "nombre": "Baiser D'amour X 90Ml", "inspiracion": "Amor Amor - Cacharel", "familia": "🌸 Floral Romántico", "notas": "Flores románticas, frutas rojas y almizcle.", "precio": "$40.600" },
  { "archivo": "Bella L'eclat X 100Ml.jpg", "nombre": "Bella L'eclat X 100Ml", "inspiracion": "La Vie Est Belle L'Éclat - Lancôme", "familia": "🍬 Dulce • 🌸 Floral", "notas": "Pera, flores blancas y praliné.", "precio": "$43.600" },
  { "archivo": "Bella X 100Ml.jpg", "nombre": "Bella X 100Ml", "inspiracion": "La Vie Est Belle - Lancôme", "familia": "🌸 Floral • 🍬 Dulce", "notas": "Grosellas negras, pera, iris, jazmín, praliné y vainilla.", "precio": "$43.000" },
  { "archivo": "Blooming Butterfly X 90Ml.jpg", "nombre": "Blooming Butterfly X 90Ml", "inspiracion": "La Bomba - Carolina Herrera", "familia": "🌸 Floral • 🍓 Frutal", "notas": "Flores frescas, frutas suaves y almizcle.", "precio": "$59.600" },
  { "archivo": "D'orgeval Blue X 100Ml.jpg", "nombre": "D'orgeval Blue X 100Ml", "inspiracion": "Light Blue - Dolce & Gabbana", "familia": "🍋 Fresco • 🌸 Floral", "notas": "Limón, flores frescas y maderas suaves.", "precio": "$38.800" },
  { "archivo": "Eva X 100Ml.jpg", "nombre": "Eva X 100Ml", "inspiracion": "Divine - Jean Paul Gaultier", "familia": "🌸 Floral", "notas": "Jazmín, rosa y almizcle blanco.", "precio": "$48.600" },
  { "archivo": "Eve X 70Ml.jpg", "nombre": "Eve X 70Ml", "inspiracion": "Fame - Paco Rabanne", "familia": "🌸 Floral • 🍋 Fresco", "notas": "Manzana, flores blancas y notas limpias.", "precio": "$48.600" },
  { "archivo": "Hvngary X 100Ml.jpg", "nombre": "Hvngary X 100Ml", "inspiracion": "Bvlgari Pour Femme - Bvlgari", "familia": "🌸 Floral • 🌳 Amaderado", "notas": "Flor de azahar, violeta, mimosa, rosa, sándalo y almizcle.", "precio": "$36.200" },
  { "archivo": "Life Is Bella Rose X 100Ml (2).jpg", "nombre": "Life Is Bella Rose X 100Ml", "inspiracion": "La Vie Est Belle En Rose - Lancôme", "familia": "🌸 Floral • 🍬 Dulce", "notas": "Frambuesa, rosa y pachulí.", "precio": "$37.200" },
  { "archivo": "Life Is Bella Rose X 100Ml.jpg", "nombre": "Life Is Bella Rose X 100Ml", "inspiracion": "La Vie Est Belle En Rose - Lancôme", "familia": "🌸 Floral • 🍬 Dulce", "notas": "Frambuesa, rosa y pachulí.", "precio": "$37.200" },
  { "archivo": "Arab - Great Musk x 100ml.jpg", "nombre": "Arab - Great Musk X 100Ml", "inspiracion": "Musk Is Great - Zimaya / Musk Therapy - Initio", "familia": "🌸 Floral • 🌳 Amaderado • 🤍 Almizcle", "notas": "Bergamota, mandarina, magnolia, grosellas negras, sándalo, almizcle blanco y almizcle rosa.", "precio": "$50.000" },
  { "archivo": "Linterviux X 100Ml.jpg", "nombre": "Linterviux X 100Ml", "inspiracion": "L'Interdit - Givenchy", "familia": "🌸 Floral • 🌳 Amaderado", "notas": "Flores elegantes, cedro y almizcle.", "precio": "$46.200" },
  { "archivo": "Lumiere x 110 ml.jpg", "nombre": "Lumiere x 110 ml", "inspiracion": "J'adore - Dior", "familia": "🌸 Floral • 🍓 Frutal", "notas": "Pera, melón, durazno, bergamota, jazmín, lirio de los valles, rosa, orquídea, almizcle y vainilla.", "precio": "$40.600" },
  { "archivo": "Miss Millionaire Fabulous X 100Ml.jpg", "nombre": "Miss Millionaire Fabulous X 100Ml", "inspiracion": "Lady Million Fabulous - Paco Rabanne", "familia": "🌸 Floral • 🕌 Oriental", "notas": "Mandarina, pimienta rosa, nardos, jazmín, vainilla y haba tonka.", "precio": "$36.600" },
  { "archivo": "Miss Millionaire Gold X 100Ml.jpg", "nombre": "Miss Millionaire Gold X 100Ml", "inspiracion": "Lady Million Gold - Paco Rabanne", "familia": "🍬 Dulce • 🕌 Oriental", "notas": "Flores dulces, miel y ámbar.", "precio": "$40.600" },
  { "archivo": "Miu Miu X 60Ml.jpg", "nombre": "Miu Miu X 60Ml", "inspiracion": "Ricci Ricci - Nina Ricci", "familia": "🌸 Floral • 🌶️ Especiado", "notas": "Ruibarbo, bergamota, rosa centifolia, nardos, pachulí y sándalo.", "precio": "$32.400" },
  { "archivo": "My Lady Way Floral X 100Ml.jpg", "nombre": "My Lady Way Floral X 100Ml", "inspiracion": "My Way Floral - Armani", "familia": "🌸 Floral • 🍋 Fresco", "notas": "Flor de azahar, mandarina verde, nardos, neroli y vainilla bourbon.", "precio": "$43.600" },
  { "archivo": "My Lady Way X 100Ml.jpg", "nombre": "My Lady Way X 100Ml", "inspiracion": "My Way - Armani", "familia": "🌸 Floral Elegante", "notas": "Azahar, jazmín y vainilla.", "precio": "$43.600" },
  { "archivo": "Night's Treasure X 100Ml.jpg", "nombre": "Night's Treasure X 100Ml", "inspiracion": "La Nuit Trésor - Lancôme", "familia": "🍬 Dulce • 🕌 Oriental", "notas": "Vainilla, ámbar y notas orientales.", "precio": "$45.200" },
  { "archivo": "Orixa X 50Ml.jpg", "nombre": "Orixa X 50Ml", "inspiracion": "L'Eau d'Issey - Issey Miyake", "familia": "🌸 Floral • 🌊 Acuático", "notas": "Loto, melón, fresia, agua de rosas, lirio de los valles y almizcle.", "precio": "$30.800" },
  { "archivo": "Parismania Fatale x 85 ml.jpg", "nombre": "Parismania Fatale x 85 ml", "inspiracion": "So Scandal! - Jean Paul Gaultier", "familia": "🌸 Floral • 🍬 Dulce", "notas": "Frambuesa, flor de azahar del naranjo, nardos, jazmín sambac y notas lácteas.", "precio": "$43.600" },
  { "archivo": "Sutil X 75Ml.jpg", "nombre": "Sutil X 75Ml", "inspiracion": "Heiress - Paris Hilton", "familia": "🍓 Frutal • 🌸 Floral", "notas": "Maracuyá, naranja, durazno, champán, madreselva y haba tonka.", "precio": "$30.600" },
  { "archivo": "Yd Irresistible X 100Ml.jpg", "nombre": "Yd Irresistible X 100Ml", "inspiracion": "Very Irresistible - Givenchy", "familia": "🌸 Floral • 🌿 Aromático", "notas": "Rosa, peonía, anís estrellado y verbena.", "precio": "$38.200" },
  { "archivo": "Yd'licious X 100Ml.jpg", "nombre": "Yd'licious X 100Ml", "inspiracion": "Be Delicious - Donna Karan", "familia": "🍓 Frutal • 🍋 Fresco", "notas": "Manzana verde, pepino, pomelo, magnolia y sándalo.", "precio": "$39.600" },
  { "archivo": "Yd12 Vip Night Club x 100 ml.jpg", "nombre": "Yd12 Vip Night Club x 100 ml", "inspiracion": "212 VIP Club Edition - Carolina Herrera", "familia": "🌸 Floral • 🍓 Frutal", "notas": "Grosellas negras, sorbete, cítricos, jazmín sambac, pachulí y almizcle blanco.", "precio": "$43.200" }
];

let perfumesHombre = [];
let perfumesMujer = [];

function obtenerRutaImagen(perfume, carpetaDefault) {
  if (perfume.imagenUrl && perfume.imagenUrl.trim() !== "") {
    return perfume.imagenUrl.trim();
  }
  const carpeta = perfume.carpeta || carpetaDefault || (perfume.genero === "mujer" ? "MUJER JPG" : "HOMBRE JPG");
  const archivo = perfume.archivo || "";
  return `img/${carpeta}/${encodeURIComponent(archivo)}`;
}

function construirLinkWsp(perfume) {
  const vend = obtenerContextoVendedor();
  const refVendedor = vend.nombre ? ` (Catálogo compartido por ${vend.nombre})` : "";
  const precioTexto = perfume.precio ? ` (${perfume.precio})` : "";

  if (perfume.estado === "agotado") {
    const textoAgotado = `Hola Aeris Fragancias!${refVendedor} Vi en la web que el perfume ${perfume.nombre} figura SIN STOCK. ¿Me podrían avisar cuando vuelva a ingresar?`;
    return `https://wa.me/${vend.telefono}?text=${encodeURIComponent(textoAgotado)}`;
  }
  const texto = `Hola Aeris Fragancias!${refVendedor} Quería consultar stock por el perfume: ${perfume.nombre}${precioTexto} - Inspirado en: ${perfume.inspiracion}`;
  return `https://wa.me/${vend.telefono}?text=${encodeURIComponent(texto)}`;
}

function compartirPerfume(perfume) {
  const urlBase = window.location.origin + window.location.pathname;
  const textoCompartir = `Mirá este perfume de Aeris Fragancias: *${perfume.nombre}*${perfume.precio ? ` (${perfume.precio})` : ""} — Inspirado en ${perfume.inspiracion || "esencias selectas"}. Catálogo: ${urlBase}`;

  if (navigator.share) {
    navigator.share({
      title: `Aeris Fragancias | ${perfume.nombre}`,
      text: textoCompartir,
      url: urlBase
    }).catch(() => {});
  } else {
    window.open(`https://wa.me/?text=${encodeURIComponent(textoCompartir)}`, "_blank");
  }
}

function abrirModalPerfume(perfume, carpetaDefault) {
  const modalEl = document.getElementById("modalPerfume");
  if (!modalEl || typeof bootstrap === "undefined") return;

  const rutaImagen = obtenerRutaImagen(perfume, carpetaDefault);
  const esAgotado = perfume.estado === "agotado";

  document.getElementById("modalPerfumeTitulo").textContent = perfume.nombre;

  const imgEl = document.getElementById("modalPerfumeImg");
  imgEl.src = rutaImagen;
  imgEl.alt = perfume.nombre;

  const precioEl = document.getElementById("modalPerfumePrecio");
  if (precioEl) {
    precioEl.textContent = perfume.precio ? perfume.precio : "Consultar precio";
  }

  const estadoBadge = document.getElementById("modalPerfumeEstadoBadge");
  if (estadoBadge) {
    estadoBadge.classList.toggle("d-none", !esAgotado);
  }

  const etiqBadge = document.getElementById("modalPerfumeEtiquetaBadge");
  if (etiqBadge) {
    if (perfume.etiqueta && !esAgotado) {
      etiqBadge.textContent = perfume.etiqueta;
      etiqBadge.classList.remove("d-none");
    } else {
      etiqBadge.classList.add("d-none");
    }
  }

  document.getElementById("modalPerfumeInspiracion").textContent = perfume.inspiracion || "—";
  document.getElementById("modalPerfumeFamilia").textContent = perfume.familia || "—";
  document.getElementById("modalPerfumeNotas").textContent = perfume.notas || "—";

  const wspBtn = document.getElementById("modalPerfumeWsp");
  wspBtn.href = construirLinkWsp(perfume);
  wspBtn.innerHTML = esAgotado
    ? `<i class="bi bi-bell me-1"></i> Avisarme cuando ingrese`
    : `<i class="bi bi-whatsapp me-1"></i> Consultar stock`;

  const btnCompartir = document.getElementById("modalPerfumeCompartir");
  if (btnCompartir) {
    btnCompartir.onclick = () => compartirPerfume(perfume);
  }

  const modalInst = bootstrap.Modal.getOrCreateInstance(modalEl);
  modalInst.show();
}

function crearCardHtml(perfume, carpetaDefault, colClasses) {
  const rutaImagen = obtenerRutaImagen(perfume, carpetaDefault);
  const linkWsp = construirLinkWsp(perfume);
  const esAgotado = perfume.estado === "agotado";
  const itemId = perfume.id || perfume.archivo || perfume.nombre;

  const precioHtml = perfume.precio
    ? `<p class="precio-card mb-3">${perfume.precio}</p>`
    : `<p class="precio-card mb-3" style="color: var(--aeris-muted); font-size: 0.9rem;">Precio a consultar</p>`;

  let badgeSuperiorHtml = "";
  if (esAgotado) {
    badgeSuperiorHtml = `<span class="badge-agotado">SIN STOCK</span>`;
  } else if (perfume.etiqueta && perfume.etiqueta.trim() !== "") {
    badgeSuperiorHtml = `<span class="badge-promo">${perfume.etiqueta}</span>`;
  }

  const botonPrincipalHtml = esAgotado
    ? `<a href="${linkWsp}" target="_blank" class="btn btn-agotado-aeris w-100">
         <i class="bi bi-bell me-1"></i> Avisarme ingreso
       </a>`
    : `<a href="${linkWsp}" target="_blank" class="btn btn-aeris w-100">
         <i class="bi bi-whatsapp me-1"></i> Consultar stock
       </a>`;

  return `
    <div class="${colClasses}">
      <div class="card card-perfume h-100 ${esAgotado ? "perfume-agotado" : ""}">
        <div class="perfume-img-wrap" data-action="abrir-modal" data-id="${encodeURIComponent(itemId)}" data-carpeta="${carpetaDefault}">
          ${badgeSuperiorHtml}
          <img src="${rutaImagen}" class="card-img-top" alt="${perfume.nombre}" loading="lazy">
          <span class="badge-ver"><i class="bi bi-zoom-in me-1"></i>Ver</span>
        </div>
        <div class="card-body d-flex flex-column justify-content-between text-center">
          <div>
            <h5 class="card-title fs-6 mb-1" style="color: var(--aeris-text);">${perfume.nombre}</h5>
            ${precioHtml}
          </div>
          <div class="d-grid gap-2">
            ${botonPrincipalHtml}
            <button type="button" class="btn btn-outline-aeris w-100" data-action="abrir-modal" data-id="${encodeURIComponent(itemId)}" data-carpeta="${carpetaDefault}">
              <i class="bi bi-info-circle me-1"></i> Ver detalles
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function vincularEventosModal(contenedor, lista, carpetaDefault) {
  contenedor.querySelectorAll('[data-action="abrir-modal"]').forEach((el) => {
    el.addEventListener("click", () => {
      const itemId = decodeURIComponent(el.getAttribute("data-id"));
      const encontrado = lista.find((item) => (item.id || item.archivo || item.nombre) === itemId);
      if (encontrado) {
        const carp = encontrado.carpeta || (encontrado.genero === "mujer" ? "MUJER JPG" : carpetaDefault);
        abrirModalPerfume(encontrado, carp);
      }
    });
  });
}

function extraerPrecioNumero(textoPrecio) {
  if (!textoPrecio) return 0;
  const limpio = String(textoPrecio).replace(/[^0-9]/g, "");
  return limpio ? parseInt(limpio, 10) : 0;
}

function obtenerPrioridadEtiqueta(perfume) {
  const etiq = (perfume.etiqueta || "").toLowerCase().trim();
  if (!etiq) return 2;
  if (etiq.includes("nuevo ingreso")) return 0;
  return 1;
}

function ordenarInventarioTienda(lista, criterio = "disponibles") {
  return [...lista].sort((a, b) => {
    const aAgotado = a.estado === "agotado" ? 1 : 0;
    const bAgotado = b.estado === "agotado" ? 1 : 0;
    if (aAgotado !== bAgotado) return aAgotado - bAgotado;

    const aPrio = obtenerPrioridadEtiqueta(a);
    const bPrio = obtenerPrioridadEtiqueta(b);
    if (aPrio !== bPrio) return aPrio - bPrio;

    if (criterio === "precio-asc") {
      const diff = extraerPrecioNumero(a.precio) - extraerPrecioNumero(b.precio);
      if (diff !== 0) return diff;
    } else if (criterio === "precio-desc") {
      const diff = extraerPrecioNumero(b.precio) - extraerPrecioNumero(a.precio);
      if (diff !== 0) return diff;
    }
    return (a.nombre || "").localeCompare(b.nombre || "", "es");
  });
}

const DEFINICION_MARCAS = [
  { id: "arabes_nicho", label: "🕌 Árabes & Nicho", keywords: ["lattafa", "marly", "xerjoff", "armaf", "haramain", "zimaya", "initio", "tom ford", "erba pura", "arab -", "arab ", "creed"] },
  { id: "paco_rabanne", label: "Paco Rabanne", keywords: ["paco rabanne", "one million", "lady million", "invictus", "phantom", "olympea", "fame", "black xs", "pure xs"] },
  { id: "carolina_herrera", label: "Carolina Herrera", keywords: ["carolina herrera", "212", "bad boy", "good girl", "la bomba", "ch men", "ch prive", "ch sublime"] },
  { id: "jean_paul_gaultier", label: "Jean Paul Gaultier", keywords: ["jean paul gaultier", "gaultier", "le male", "le beau", "scandal", "divine", "ultra male"] },
  { id: "armani", label: "Giorgio Armani", keywords: ["armani", "acqua di gi", "my way"] },
  { id: "dior", label: "Dior", keywords: ["dior", "sauvage", "j'adore", "jadore"] },
  { id: "lancome", label: "Lancôme", keywords: ["lancôme", "lancome", "vie est belle", "nuit trésor", "nuit tresor"] },
  { id: "givenchy", label: "Givenchy", keywords: ["givenchy", "l'interdit", "linterdit", "very irresistible", "xeryus", "ange ou demon"] },
  { id: "ysl", label: "Yves Saint Laurent", keywords: ["yves saint laurent", "ysl", "black opium"] },
  { id: "dolce_gabbana", label: "Dolce & Gabbana", keywords: ["dolce", "gabbana", "light blue"] }
];

function obtenerMarcaPerfume(perfume) {
  const texto = `${perfume.inspiracion || ""} ${perfume.nombre || ""}`.toLowerCase();
  for (const marca of DEFINICION_MARCAS) {
    if (marca.keywords.some((kw) => texto.includes(kw))) {
      return marca.id;
    }
  }
  return "otras_marcas";
}

function construirChipsMarcas(listaPerfumes, contenedorId, onSelectMarca) {
  const wrap = document.getElementById(contenedorId);
  if (!wrap) return;

  const conteos = {};
  listaPerfumes.forEach((p) => {
    const m = obtenerMarcaPerfume(p);
    conteos[m] = (conteos[m] || 0) + 1;
  });

  const botones = [
    `<button type="button" class="chip-aroma active" data-marca="todos">Todos (${listaPerfumes.length})</button>`
  ];

  DEFINICION_MARCAS.forEach((m) => {
    if (conteos[m.id] > 0) {
      botones.push(`<button type="button" class="chip-aroma" data-marca="${m.id}">${m.label} <span class="opacity-75">(${conteos[m.id]})</span></button>`);
    }
  });

  if (conteos["otras_marcas"] > 0) {
    botones.push(`<button type="button" class="chip-aroma" data-marca="otras_marcas">✨ Otras Marcas <span class="opacity-75">(${conteos["otras_marcas"]})</span></button>`);
  }

  wrap.innerHTML = botones.join("");

  wrap.querySelectorAll(".chip-aroma").forEach((btn) => {
    btn.addEventListener("click", () => {
      wrap.querySelectorAll(".chip-aroma").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      onSelectMarca(btn.getAttribute("data-marca") || "todos");
    });
  });
}

function renderizarCatalogo(listaPerfumes, carpetaDefault, idContenedor, criterioOrden = "disponibles") {
  const contenedor = document.getElementById(idContenedor);
  if (!contenedor) return;

  if (listaPerfumes.length === 0) {
    contenedor.innerHTML = `<p class="text-center py-5" style="color: var(--aeris-muted);">No se encontraron fragancias que coincidan con tu búsqueda o filtro.</p>`;
    return;
  }

  const ordenada = ordenarInventarioTienda(listaPerfumes, criterioOrden);

  contenedor.innerHTML = ordenada
    .map((perfume) => {
      const carp = perfume.carpeta || (perfume.genero === "mujer" ? "MUJER JPG" : carpetaDefault);
      return crearCardHtml(perfume, carp, "col-12 col-sm-6 col-md-4 col-lg-3");
    })
    .join("");

  vincularEventosModal(contenedor, ordenada, carpetaDefault);
}

function obtenerCuatroAleatorios(pool) {
  const copia = [...pool];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, 4);
}

function pintarCardsDestacados(contDestacados) {
  const disponiblesH = perfumesHombre.filter((p) => p.estado !== "agotado");
  const disponiblesM = perfumesMujer.filter((p) => p.estado !== "agotado");

  let poolTotal = [
    ...disponiblesH.map((perfume) => ({ perfume, carpeta: "HOMBRE JPG" })),
    ...disponiblesM.map((perfume) => ({ perfume, carpeta: "MUJER JPG" }))
  ];

  if (poolTotal.length < 4) {
    poolTotal = [
      ...perfumesHombre.map((perfume) => ({ perfume, carpeta: "HOMBRE JPG" })),
      ...perfumesMujer.map((perfume) => ({ perfume, carpeta: "MUJER JPG" }))
    ];
  }

  const seleccionados = obtenerCuatroAleatorios(poolTotal);

  contDestacados.innerHTML = seleccionados
    .map((entry) => crearCardHtml(entry.perfume, entry.carpeta, "col-12 col-sm-6 col-lg-3"))
    .join("");

  contDestacados.querySelectorAll('[data-action="abrir-modal"]').forEach((el) => {
    el.addEventListener("click", () => {
      const itemId = decodeURIComponent(el.getAttribute("data-id"));
      const carpeta = el.getAttribute("data-carpeta");
      const pool = carpeta === "HOMBRE JPG" ? perfumesHombre : perfumesMujer;
      const encontrado = pool.find((item) => (item.id || item.archivo || item.nombre) === itemId);
      if (encontrado) {
        abrirModalPerfume(encontrado, carpeta);
      }
    });
  });
}

function renderizarDestacadosAleatorios(contDestacados, conAnimacion = false) {
  if (!conAnimacion) {
    pintarCardsDestacados(contDestacados);
    return;
  }

  contDestacados.style.minHeight = `${contDestacados.offsetHeight}px`;
  contDestacados.classList.add("destacados-saliendo");

  setTimeout(() => {
    pintarCardsDestacados(contDestacados);
    requestAnimationFrame(() => {
      contDestacados.classList.remove("destacados-saliendo");
      setTimeout(() => {
        contDestacados.style.minHeight = "";
      }, 450);
    });
  }, 450);
}

function actualizarCantidadesBotones() {
  const spanHombre = document.getElementById("contador-hombre");
  if (spanHombre) spanHombre.textContent = perfumesHombre.length;

  const spanMujer = document.getElementById("contador-mujer");
  if (spanMujer) spanMujer.textContent = perfumesMujer.length;
}

async function cargarCatalogoDesdeNube() {
  try {
    if (typeof db === "undefined") throw new Error("Firebase no inicializado");

    const snapshot = await db.collection("perfumes").get();

    if (snapshot.empty) {
      perfumesHombre = ordenarInventarioTienda(
        catalogoRespaldoHombre.map((p, i) => ({ ...p, id: `h_${i}`, genero: "hombre", estado: "disponible" }))
      );
      perfumesMujer = ordenarInventarioTienda(
        catalogoRespaldoMujer.map((p, i) => ({ ...p, id: `m_${i}`, genero: "mujer", estado: "disponible" }))
      );
      return;
    }

    const todos = [];
    snapshot.forEach((doc) => {
      todos.push({ id: doc.id, ...doc.data() });
    });

    const visibles = ordenarInventarioTienda(todos.filter((p) => p.estado !== "oculto"));

    perfumesHombre = visibles.filter((p) => (p.genero || "").toLowerCase() === "hombre");
    perfumesMujer = visibles.filter((p) => (p.genero || "").toLowerCase() === "mujer");
  } catch (err) {
    console.warn("Cargando catálogo de respaldo local:", err);
    perfumesHombre = ordenarInventarioTienda(
      catalogoRespaldoHombre.map((p, i) => ({ ...p, id: `h_${i}`, genero: "hombre", estado: "disponible" }))
    );
    perfumesMujer = ordenarInventarioTienda(
      catalogoRespaldoMujer.map((p, i) => ({ ...p, id: `m_${i}`, genero: "mujer", estado: "disponible" }))
    );
  }
}

function configurarFiltrosPagina(listaBase, carpetaDefault, idContenedor) {
  const estado = {
    texto: "",
    categoria: "todos",
    marcas: new Set(),
    tamanos: new Set(),
    orden: "disponibles",
    onResetText: () => {
      estado.texto = "";
      const b = document.getElementById("buscador");
      if (b) b.value = "";
    }
  };

  function aplicarFiltros() {
    const filtrados = listaBase.filter((p) => {
      const coincideTexto =
        estado.texto === "" ||
        (p.nombre || "").toLowerCase().includes(estado.texto) ||
        (p.inspiracion || "").toLowerCase().includes(estado.texto) ||
        (p.familia || "").toLowerCase().includes(estado.texto) ||
        (p.notas || "").toLowerCase().includes(estado.texto) ||
        (p.precio || "").toLowerCase().includes(estado.texto);

      const coincideMarca = estado.marcas.size === 0 || estado.marcas.has(obtenerMarcaPerfume(p));
      const coincideTamano = estado.tamanos.size === 0 || estado.tamanos.has(obtenerTamanoMl(p));
      return coincideTexto && coincideMarca && coincideTamano;
    });

    const contenedor = document.getElementById(idContenedor);
    if (!contenedor) return;

    if (filtrados.length === 0) {
      contenedor.innerHTML = `<p class="text-center py-5 col-12" style="color: var(--aeris-muted);">No se encontraron fragancias que coincidan con tu búsqueda o filtros.</p>`;
      return;
    }

    const ordenada = ordenarInventarioTienda(filtrados, estado.orden);
    contenedor.innerHTML = ordenada
      .map((perfume) => {
        const carp = perfume.carpeta || (perfume.genero === "mujer" ? "MUJER JPG" : carpetaDefault);
        return crearCardHtml(perfume, carp, "col-12 col-sm-6 col-xl-4");
      })
      .join("");
    vincularEventosModal(contenedor, ordenada, carpetaDefault);
  }

  renderizarSidebarFiltros({
    sidebarId: "sidebar-filtros-pagina",
    listaBase,
    mostrarCategorias: false,
    estado,
    onChange: aplicarFiltros
  });

  const buscador = document.getElementById("buscador");
  if (buscador) {
    buscador.addEventListener("input", (e) => {
      estado.texto = e.target.value.toLowerCase().trim();
      aplicarFiltros();
    });
  }

  aplicarFiltros();
}


// Extraer tamaño en ml del nombre o archivo (ej: "x 100 ml", "X 120Ml", "x85 ml")
function obtenerTamanoMl(perfume) {
  const txt = `${perfume.nombre || ""} ${perfume.archivo || ""}`;
  const match = txt.match(/(\d{2,3})\s*ml/i);
  if (match) return `${match[1]} ml`;
  return "Otro";
}

function obtenerNumeroMl(label) {
  const m = String(label).match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 9999;
}

function obtenerGeneroNormalizado(perfume) {
  const g = (perfume.genero || "").toLowerCase().trim();
  if (g === "unisex") return "unisex";
  if (g === "mujer") return "mujer";
  return "hombre";
}

function renderizarSidebarFiltros({
  sidebarId,
  listaBase,
  mostrarCategorias = true,
  estado,
  onChange
}) {
  const el = document.getElementById(sidebarId);
  if (!el) return;

  // Conteos
  const catCounts = { todos: listaBase.length, hombre: 0, mujer: 0, unisex: 0 };
  const marcaCounts = {};
  const mlCounts = {};

  listaBase.forEach((p) => {
    const g = obtenerGeneroNormalizado(p);
    catCounts[g] = (catCounts[g] || 0) + 1;

    const m = obtenerMarcaPerfume(p);
    marcaCounts[m] = (marcaCounts[m] || 0) + 1;

    const ml = obtenerTamanoMl(p);
    mlCounts[ml] = (mlCounts[ml] || 0) + 1;
  });

  const marcasOrdenadas = [
    ...DEFINICION_MARCAS.filter((m) => marcaCounts[m.id] > 0).map((m) => ({ id: m.id, label: m.label, count: marcaCounts[m.id] }))
  ];
  if (marcaCounts["otras_marcas"] > 0) {
    marcasOrdenadas.push({ id: "otras_marcas", label: "✨ Otras Marcas", count: marcaCounts["otras_marcas"] });
  }

  const tamanosOrdenados = Object.keys(mlCounts).sort((a, b) => obtenerNumeroMl(a) - obtenerNumeroMl(b));

  const categoriasHtml = mostrarCategorias
    ? `
      <div class="filtro-grupo">
        <div class="filtro-grupo-titulo">Categorías</div>
        <div class="filtro-cat-list">
          <button type="button" class="filtro-cat-btn ${estado.categoria === "todos" ? "active" : ""}" data-cat="todos">
            <span>TODOS</span><span class="filtro-count">(${catCounts.todos})</span>
          </button>
          <button type="button" class="filtro-cat-btn ${estado.categoria === "hombre" ? "active" : ""}" data-cat="hombre">
            <span>HOMBRE</span><span class="filtro-count">(${catCounts.hombre})</span>
          </button>
          <button type="button" class="filtro-cat-btn ${estado.categoria === "mujer" ? "active" : ""}" data-cat="mujer">
            <span>MUJER</span><span class="filtro-count">(${catCounts.mujer})</span>
          </button>
          <button type="button" class="filtro-cat-btn ${estado.categoria === "unisex" ? "active" : ""}" data-cat="unisex">
            <span>UNISEX</span><span class="filtro-count">(${catCounts.unisex})</span>
          </button>
        </div>
      </div>`
    : "";

  const marcasHtml = marcasOrdenadas
    .map(
      (m) => `
      <label class="filtro-check-item">
        <input type="checkbox" data-filtro-marca="${m.id}" ${estado.marcas.has(m.id) ? "checked" : ""}>
        <span>${m.label}</span>
        <span class="filtro-count">(${m.count})</span>
      </label>`
    )
    .join("");

  const tamanosHtml = tamanosOrdenados
    .map(
      (ml) => `
      <label class="filtro-check-item">
        <input type="checkbox" data-filtro-ml="${ml}" ${estado.tamanos.has(ml) ? "checked" : ""}>
        <span>${ml}</span>
        <span class="filtro-count">(${mlCounts[ml]})</span>
      </label>`
    )
    .join("");

  el.innerHTML = `
    <div class="filtros-sidebar-header">
      <h3 class="filtros-sidebar-title"><i class="bi bi-sliders me-1"></i> Filtros</h3>
      <button type="button" class="btn-limpiar-sidebar" data-action="limpiar-todo">Limpiar</button>
    </div>

    ${categoriasHtml}

    <div class="filtro-grupo">
      <div class="filtro-grupo-titulo">Marca / Diseñador</div>
      <div class="filtro-check-list">
        ${marcasHtml}
      </div>
    </div>

    <div class="filtro-grupo">
      <div class="filtro-grupo-titulo">Tamaño</div>
      <div class="filtro-check-list">
        ${tamanosHtml}
      </div>
    </div>

    <div class="filtro-grupo">
      <div class="filtro-grupo-titulo">Precio</div>
      <select class="form-select buscador-aeris form-select-sm" data-filtro-orden>
        <option value="disponibles" ${estado.orden === "disponibles" ? "selected" : ""}>Destacados / En stock primero</option>
        <option value="precio-asc" ${estado.orden === "precio-asc" ? "selected" : ""}>Menor a mayor</option>
        <option value="precio-desc" ${estado.orden === "precio-desc" ? "selected" : ""}>Mayor a menor</option>
        <option value="az" ${estado.orden === "az" ? "selected" : ""}>Nombre: A - Z</option>
      </select>
    </div>
  `;

  // Bind events
  el.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      estado.categoria = btn.getAttribute("data-cat") || "todos";
      el.querySelectorAll("[data-cat]").forEach((b) => b.classList.toggle("active", b === btn));
      onChange();
    });
  });

  el.querySelectorAll("[data-filtro-marca]").forEach((chk) => {
    chk.addEventListener("change", () => {
      const m = chk.getAttribute("data-filtro-marca");
      if (chk.checked) estado.marcas.add(m);
      else estado.marcas.delete(m);
      onChange();
    });
  });

  el.querySelectorAll("[data-filtro-ml]").forEach((chk) => {
    chk.addEventListener("change", () => {
      const ml = chk.getAttribute("data-filtro-ml");
      if (chk.checked) estado.tamanos.add(ml);
      else estado.tamanos.delete(ml);
      onChange();
    });
  });

  const selOrden = el.querySelector("[data-filtro-orden]");
  if (selOrden) {
    selOrden.addEventListener("change", (e) => {
      estado.orden = e.target.value || "disponibles";
      onChange();
    });
  }

  const btnLimpiar = el.querySelector('[data-action="limpiar-todo"]');
  if (btnLimpiar) {
    btnLimpiar.addEventListener("click", () => {
      estado.categoria = "todos";
      estado.marcas.clear();
      estado.tamanos.clear();
      estado.orden = "disponibles";
      if (estado.onResetText) estado.onResetText();
      renderizarSidebarFiltros({ sidebarId, listaBase, mostrarCategorias, estado, onChange });
      onChange();
    });
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const vend = obtenerContextoVendedor();

  if (vend.nombre) {
    document.querySelectorAll(".wsp-flotante").forEach((el) => {
      el.href = `https://wa.me/${vend.telefono}?text=${encodeURIComponent(`Hola Aeris Fragancias! (Catálogo compartido por ${vend.nombre}) Quería hacer una consulta.`)}`;
    });
    const btnRegalo = document.getElementById("btnAsesoramientoRegalo");
    if (btnRegalo) {
      btnRegalo.href = `https://wa.me/${vend.telefono}?text=${encodeURIComponent(`Hola Aeris Fragancias! (Catálogo compartido por ${vend.nombre}) Busco asesoramiento para elegir un perfume de regalo.`)}`;
    }
  }

  iniciarBarraAnuncios();

  const contDestacados = document.getElementById("contenedor-destacados");
  const contHombre = document.getElementById("contenedor-hombre");
  const contMujer = document.getElementById("contenedor-mujer");

  const spinnerHtml = `<div class="col-12 text-center py-5" style="color: var(--aeris-gold);"><div class="spinner-border spinner-border-sm me-2" role="status"></div>Cargando catálogo actualizado...</div>`;
  if (contDestacados) contDestacados.innerHTML = spinnerHtml;
  if (contHombre) contHombre.innerHTML = spinnerHtml;
  if (contMujer) contMujer.innerHTML = spinnerHtml;

  await cargarCatalogoDesdeNube();
  actualizarCantidadesBotones();

  const todosCatalogo = [...perfumesHombre, ...perfumesMujer];
  iniciarModalBienvenidaNavidad();
  iniciarQuizRegalo(todosCatalogo);
  iniciarBloquesEditoriales();

  const buscadorGlobal = document.getElementById("buscador-global");
  const contResultadosGlobales = document.getElementById("contenedor-resultados-globales");
  const contadorGlobales = document.getElementById("contador-resultados-globales");
  const btnLimpiarGlobal = document.getElementById("btnLimpiarGlobal");
  const sidebarGlobal = document.getElementById("sidebar-filtros-global");

  if (contResultadosGlobales && sidebarGlobal) {
    const estadoGlobal = {
      texto: "",
      categoria: "todos",
      marcas: new Set(),
      tamanos: new Set(),
      orden: "disponibles",
      onResetText: () => {
        estadoGlobal.texto = "";
        if (buscadorGlobal) buscadorGlobal.value = "";
        if (btnLimpiarGlobal) btnLimpiarGlobal.classList.add("d-none");
      }
    };

    function ejecutarBusquedaGlobal() {
      estadoGlobal.texto = buscadorGlobal ? buscadorGlobal.value.toLowerCase().trim() : "";
      if (btnLimpiarGlobal) {
        const hayFiltro = estadoGlobal.texto !== "" || estadoGlobal.categoria !== "todos" || estadoGlobal.marcas.size > 0 || estadoGlobal.tamanos.size > 0;
        btnLimpiarGlobal.classList.toggle("d-none", !hayFiltro);
      }

      const matches = todosCatalogo.filter((p) => {
        const g = obtenerGeneroNormalizado(p);
        const coincideCat = estadoGlobal.categoria === "todos" || g === estadoGlobal.categoria;
        const coincideTexto =
          estadoGlobal.texto === "" ||
          (p.nombre || "").toLowerCase().includes(estadoGlobal.texto) ||
          (p.inspiracion || "").toLowerCase().includes(estadoGlobal.texto) ||
          (p.familia || "").toLowerCase().includes(estadoGlobal.texto) ||
          (p.notas || "").toLowerCase().includes(estadoGlobal.texto) ||
          (p.precio || "").toLowerCase().includes(estadoGlobal.texto);
        const coincideMarca = estadoGlobal.marcas.size === 0 || estadoGlobal.marcas.has(obtenerMarcaPerfume(p));
        const coincideTamano = estadoGlobal.tamanos.size === 0 || estadoGlobal.tamanos.has(obtenerTamanoMl(p));
        return coincideCat && coincideTexto && coincideMarca && coincideTamano;
      });

      if (contadorGlobales) contadorGlobales.textContent = matches.length;

      if (matches.length === 0) {
        contResultadosGlobales.innerHTML = `<p class="text-center py-5 col-12" style="color: var(--aeris-muted);">No se encontraron fragancias que coincidan con tu búsqueda o filtros.</p>`;
        return;
      }

      const ordenada = ordenarInventarioTienda(matches, estadoGlobal.orden);
      contResultadosGlobales.innerHTML = ordenada
        .map((perfume) => {
          const carp = perfume.carpeta || (perfume.genero === "mujer" ? "MUJER JPG" : "HOMBRE JPG");
          return crearCardHtml(perfume, carp, "col-12 col-sm-6 col-xl-4");
        })
        .join("");
      vincularEventosModal(contResultadosGlobales, ordenada, "HOMBRE JPG");
    }

    renderizarSidebarFiltros({
      sidebarId: "sidebar-filtros-global",
      listaBase: todosCatalogo,
      mostrarCategorias: true,
      estado: estadoGlobal,
      onChange: ejecutarBusquedaGlobal
    });

    if (buscadorGlobal) {
      buscadorGlobal.addEventListener("input", ejecutarBusquedaGlobal);
    }

    if (btnLimpiarGlobal) {
      btnLimpiarGlobal.addEventListener("click", () => {
        estadoGlobal.texto = "";
        estadoGlobal.categoria = "todos";
        estadoGlobal.marcas.clear();
        estadoGlobal.tamanos.clear();
        estadoGlobal.orden = "disponibles";
        if (buscadorGlobal) buscadorGlobal.value = "";
        renderizarSidebarFiltros({
          sidebarId: "sidebar-filtros-global",
          listaBase: todosCatalogo,
          mostrarCategorias: true,
          estado: estadoGlobal,
          onChange: ejecutarBusquedaGlobal
        });
        ejecutarBusquedaGlobal();
      });
    }

    ejecutarBusquedaGlobal();
  }

  if (contDestacados) {
    renderizarDestacadosAleatorios(contDestacados, false);

    let intervaloDestacados = setInterval(() => {
      renderizarDestacadosAleatorios(contDestacados, true);
    }, 4500);

    contDestacados.addEventListener("mouseenter", () => clearInterval(intervaloDestacados));
    contDestacados.addEventListener("mouseleave", () => {
      clearInterval(intervaloDestacados);
      intervaloDestacados = setInterval(() => renderizarDestacadosAleatorios(contDestacados, true), 4500);
    });

    const modalEl = document.getElementById("modalPerfume");
    if (modalEl) {
      modalEl.addEventListener("show.bs.modal", () => clearInterval(intervaloDestacados));
      modalEl.addEventListener("hidden.bs.modal", () => {
        clearInterval(intervaloDestacados);
        intervaloDestacados = setInterval(() => renderizarDestacadosAleatorios(contDestacados, true), 4500);
      });
    }
  }

  if (contHombre) {
    configurarFiltrosPagina(perfumesHombre, "HOMBRE JPG", "contenedor-hombre");
  }

  if (contMujer) {
    configurarFiltrosPagina(perfumesMujer, "MUJER JPG", "contenedor-mujer");
  }

  const formContacto = document.getElementById("form-contacto");
  if (formContacto) {
    formContacto.addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = document.getElementById("nombre").value;
      const mensaje = document.getElementById("mensaje").value;
      const refV = vend.nombre ? ` (Catálogo compartido por ${vend.nombre})` : "";
      const textoFinal = encodeURIComponent(`Hola Aeris Fragancias!${refV} Soy ${nombre}. ${mensaje}`);
      window.open(`https://wa.me/${vend.telefono}?text=${textoFinal}`, "_blank");
    });
  }
});


// ================================================================
// MEJORAS VISUALES NAVIDAD: Barra de anuncios, Modal Bienvenida,
// Bloques Editoriales y Asesor/Quiz Rápido de Regalo
// ================================================================
function iniciarBarraAnuncios() {
  const el = document.getElementById("announcement-text");
  if (!el) return;
  const mensajes = [
    "🚚 Entregas en el día en Tandil • Envíos a domicilio y puntos de encuentro",
    "🎁 Especial Navidad: consultá por combos y regalos según tu presupuesto",
    "✨ Nuevos ingresos árabes y de diseñador en stock"
  ];
  let idx = 0;
  setInterval(() => {
    el.classList.add("fade-out");
    setTimeout(() => {
      idx = (idx + 1) % mensajes.length;
      el.textContent = mensajes[idx];
      el.classList.remove("fade-out");
    }, 350);
  }, 4200);
}

function iniciarModalBienvenidaNavidad() {
  const modalEl = document.getElementById("modalBienvenidaNavidad");
  if (!modalEl || typeof bootstrap === "undefined") return;
  if (sessionStorage.getItem("aeris_navidad_visto")) return;

  setTimeout(() => {
    const inst = bootstrap.Modal.getOrCreateInstance(modalEl);
    inst.show();
    sessionStorage.setItem("aeris_navidad_visto", "1");
  }, 900);

  const btnQuiz = document.getElementById("btnAbrirQuizDesdeNavidad");
  if (btnQuiz) {
    btnQuiz.addEventListener("click", () => {
      const inst = bootstrap.Modal.getOrCreateInstance(modalEl);
      inst.hide();
      const quizEl = document.getElementById("modalQuizRegalo");
      if (quizEl) {
        setTimeout(() => bootstrap.Modal.getOrCreateInstance(quizEl).show(), 300);
      }
    });
  }
}

function iniciarQuizRegalo(todosCatalogo) {
  const paso1 = document.getElementById("quiz-paso-1");
  const paso2 = document.getElementById("quiz-paso-2");
  const resultados = document.getElementById("quiz-resultados");
  const contRes = document.getElementById("quiz-resultados-contenedor");
  if (!paso1 || !paso2 || !resultados || !contRes) return;

  let generoSel = "todos";

  function mostrarPaso(num) {
    paso1.classList.toggle("d-none", num !== 1);
    paso2.classList.toggle("d-none", num !== 2);
    resultados.classList.toggle("d-none", num !== 3);
  }

  document.querySelectorAll("[data-quiz-genero]").forEach((btn) => {
    btn.addEventListener("click", () => {
      generoSel = btn.getAttribute("data-quiz-genero") || "todos";
      mostrarPaso(2);
    });
  });

  const btnVolver1 = document.getElementById("quiz-volver-1");
  if (btnVolver1) btnVolver1.addEventListener("click", () => mostrarPaso(1));

  const btnReiniciar = document.getElementById("quiz-reiniciar");
  if (btnReiniciar) btnReiniciar.addEventListener("click", () => mostrarPaso(1));

  document.querySelectorAll("[data-quiz-estilo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const estilo = btn.getAttribute("data-quiz-estilo");
      let pool = todosCatalogo.filter((p) => p.estado !== "agotado");
      if (generoSel !== "todos") {
        pool = pool.filter((p) => (p.genero || "").toLowerCase() === generoSel);
      }

      if (estilo === "arabe") {
        pool = pool.filter((p) => obtenerMarcaPerfume(p) === "arabes_nicho");
      } else {
        pool = pool.filter((p) => {
          const txt = `${p.familia || ""} ${p.notas || ""}`.toLowerCase();
          if (estilo === "dulce") return txt.includes("dulce") || txt.includes("vainilla") || txt.includes("oriental");
          if (estilo === "fresco") return txt.includes("fresco") || txt.includes("cítrico") || txt.includes("acuático") || txt.includes("citrico") || txt.includes("acuatico");
          if (estilo === "amaderado") return txt.includes("amaderado") || txt.includes("cedro") || txt.includes("especiado");
          return true;
        });
      }

      const ordenados = ordenarInventarioTienda(pool).slice(0, 3);
      if (ordenados.length === 0) {
        contRes.innerHTML = `<div class="col-12 text-center py-3" style="color: var(--aeris-muted);">No encontramos coincidencias exactas en stock. Escribinos por WhatsApp y te asesoramos personalmente.</div>`;
      } else {
        contRes.innerHTML = ordenados
          .map((p) => crearCardHtml(p, p.genero === "mujer" ? "MUJER JPG" : "HOMBRE JPG", "col-12 col-md-4"))
          .join("");
        vincularEventosModal(contRes, ordenados, "HOMBRE JPG");
      }
      mostrarPaso(3);
    });
  });
}

function iniciarBloquesEditoriales() {
  const buscadorGlobal = document.getElementById("buscador-global");
  document.querySelectorAll("[data-aroma-query]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = btn.getAttribute("data-aroma-query") || "";
      if (buscadorGlobal) {
        buscadorGlobal.value = q;
        buscadorGlobal.dispatchEvent(new Event("input"));
        buscadorGlobal.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });
  document.querySelectorAll("[data-marca-filtro]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const marca = btn.getAttribute("data-marca-filtro");
      const chk = document.querySelector(`#sidebar-filtros-global input[data-filtro-marca="${marca}"]`);
      if (chk) {
        if (!chk.checked) chk.click();
        chk.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });
}
