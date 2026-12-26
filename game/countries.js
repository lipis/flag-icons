// Everything the game teaches. Codes match the files in /flags.

// code: [name, capital, where the capital is (longitude, latitude), a hook to
// remember the flag or the capital by]
// prettier-ignore
export const COUNTRIES = {
  // North Africa
  eg: ["Egypt", "Cairo", [31.25, 30.06], "Red, white and black, with a golden eagle in the middle."],
  ma: ["Morocco", "Rabat", [-6.83, 34.01], "A green star drawn in one line on red. Rabat, not Casablanca."],
  dz: ["Algeria", "Algiers", [3.09, 36.73], "Half green, half white, with a red crescent and star. The largest country in Africa."],
  tn: ["Tunisia", "Tunis", [10.17, 36.82], "Türkiye's crescent and star, moved inside a white disc."],
  ly: ["Libya", "Tripoli", [13.19, 32.89], "A thick black band between red and green, with a white crescent and star."],
  sd: ["Sudan", "Khartoum", [32.53, 15.55], "A green triangle on red, white and black. In Khartoum the Blue and the White Nile meet."],

  // West Africa
  ng: ["Nigeria", "Abuja", [7.5, 9.06], "Green, white, green. Abuja took over from Lagos in 1991."],
  gh: ["Ghana", "Accra", [-0.2, 5.56], "Red, gold and green with a black star. The football team is called the Black Stars."],
  sn: ["Senegal", "Dakar", [-17.44, 14.69], "Mali's flag with a green star. Dakar is at the western tip of mainland Africa."],
  ci: ["Côte d'Ivoire", "Yamoussoukro", [-5.28, 6.82], "Ireland's flag the other way round. Yamoussoukro, not Abidjan."],
  ml: ["Mali", "Bamako", [-8, 12.65], "Green, yellow, red. Read it backwards and you get Guinea."],
  bf: ["Burkina Faso", "Ouagadougou", [-1.53, 12.37], "Red over green with a yellow star. Locals just call the capital Ouaga."],
  ne: ["Niger", "Niamey", [2.11, 13.51], "Like India's flag, with an orange sun in place of the wheel."],
  bj: ["Benin", "Porto-Novo", [2.6, 6.5], "A green bar next to yellow and red. Porto-Novo, not Cotonou."],
  tg: ["Togo", "Lomé", [1.22, 6.13], "Green and yellow stripes with a white star on red. Lomé sits right on the border with Ghana."],
  gn: ["Guinea", "Conakry", [-13.68, 9.54], "Red, yellow, green. Read it backwards and you get Mali."],
  gw: ["Guinea-Bissau", "Bissau", [-15.6, 11.86], "A black star on a red bar, next to yellow and green. The capital is in the name."],
  sl: ["Sierra Leone", "Freetown", [-13.24, 8.49], "Green, white and blue: hills, justice and the sea. Freed slaves founded Freetown."],
  lr: ["Liberia", "Monrovia", [-10.8, 6.3], "The US flag with a single star. Monrovia is named after US president James Monroe."],
  gm: ["Gambia", "Banjul", [-16.58, 13.45], "The blue band is the river Gambia. The whole country is just its two banks."],
  cv: ["Cabo Verde", "Praia", [-23.51, 14.93], "A ring of ten stars, one for each island."],
  mr: ["Mauritania", "Nouakchott", [-15.98, 18.09], "A golden crescent lying on its back. The red stripes were added in 2017."],

  // Central Africa
  cd: ["DR Congo", "Kinshasa", [15.31, -4.33], "Sky blue with a red diagonal and a yellow star. Kinshasa faces Brazzaville across the river."],
  cg: ["Republic of the Congo", "Brazzaville", [15.28, -4.27], "Green and red with a yellow diagonal. Brazzaville faces Kinshasa across the river."],
  cm: ["Cameroon", "Yaoundé", [11.52, 3.87], "Green, red and yellow with one star in the middle. Yaoundé, not Douala."],
  ga: ["Gabon", "Libreville", [9.45, 0.39], "Green for the forest, yellow for the equator, blue for the sea."],
  gq: ["Equatorial Guinea", "Ciudad de la Paz", [10.82, 1.59], "A blue triangle and a silk cotton tree. The capital moved here from Malabo in January 2026."],
  td: ["Chad", "N'Djamena", [15.04, 12.11], "The same as Romania's flag, with a slightly darker blue."],
  cf: ["Central African Republic", "Bangui", [18.55, 4.36], "Four stripes lying down and a red one standing up through them."],
  st: ["São Tomé and Príncipe", "São Tomé", [6.73, 0.34], "Two black stars for the two islands."],

  // East Africa
  ke: ["Kenya", "Nairobi", [36.82, -1.28], "A Maasai shield in front of two crossed spears."],
  tz: ["Tanzania", "Dodoma", [35.74, -6.17], "A black diagonal edged in yellow, between green and blue. Dodoma, not Dar es Salaam."],
  et: ["Ethiopia", "Addis Ababa", [38.75, 9.02], "A yellow star on a blue disc. Its green, yellow and red inspired flags all over Africa."],
  ug: ["Uganda", "Kampala", [32.58, 0.32], "A crowned crane on black, yellow and red stripes."],
  rw: ["Rwanda", "Kigali", [30.06, -1.95], "A big blue sky with the sun in the corner, over yellow and green."],
  bi: ["Burundi", "Gitega", [29.92, -3.43], "A white cross like an X, with three stars in the middle. Gitega replaced Bujumbura in 2019."],
  so: ["Somalia", "Mogadishu", [45.34, 2.04], "One white star on light blue. The country is the Horn of Africa's tip."],
  dj: ["Djibouti", "Djibouti", [43.15, 11.59], "A red star on a white triangle, next to light blue and green. The capital has the same name."],
  er: ["Eritrea", "Asmara", [38.93, 15.34], "A red triangle across the whole flag, with a golden olive wreath."],
  ss: ["South Sudan", "Juba", [31.58, 4.85], "Kenya's stripes with a blue triangle and a yellow star. Independent since 2011."],

  // Southern Africa
  za: ["South Africa", "Pretoria", [28.19, -25.74], "A green Y on its side and six colours. Cape Town and Bloemfontein are capitals too."],
  na: ["Namibia", "Windhoek", [17.08, -22.56], "A red diagonal between blue and green, with a yellow sun in the corner."],
  bw: ["Botswana", "Gaborone", [25.91, -24.65], "Light blue for rain, black and white for the zebra."],
  zw: ["Zimbabwe", "Harare", [31.05, -17.83], "Seven stripes and a golden bird, carved in stone at Great Zimbabwe."],
  zm: ["Zambia", "Lusaka", [28.29, -15.41], "Plain green, with an orange eagle and three stripes squeezed in the far corner."],
  mz: ["Mozambique", "Maputo", [32.58, -25.97], "The only national flag with a modern rifle on it."],
  mw: ["Malawi", "Lilongwe", [33.79, -13.97], "A red sun rising on a black stripe."],
  ao: ["Angola", "Luanda", [13.23, -8.84], "Half a cogwheel and a machete, on red and black."],
  ls: ["Lesotho", "Maseru", [27.48, -29.32], "A black straw hat in the middle. South Africa surrounds the whole country."],
  sz: ["Eswatini", "Mbabane", [31.13, -26.32], "A black and white shield lying on its side. It was called Swaziland until 2018."],

  // Indian Ocean
  mg: ["Madagascar", "Antananarivo", [47.54, -18.91], "A white bar next to red and green. The fourth-largest island in the world."],
  mu: ["Mauritius", "Port Louis", [57.5, -20.16], "Four plain stripes: red, blue, yellow, green. The dodo lived here."],
  sc: ["Seychelles", "Victoria", [55.46, -4.62], "Five rays opening from the bottom corner. The smallest country in Africa."],
  km: ["Comoros", "Moroni", [43.26, -11.7], "Four stars and four stripes for four islands. One of them, Mayotte, is still French."],

  // Middle East
  tr: ["Türkiye", "Ankara", [32.85, 39.92], "White crescent and star on red. Ankara, not Istanbul."],
  cy: ["Cyprus", "Nicosia", [33.36, 35.18], "A map of the island over two olive branches."],
  sy: ["Syria", "Damascus", [36.29, 33.51], "Green, white and black with three red stars. This version replaced the red one in 2025."],
  lb: ["Lebanon", "Beirut", [35.5, 33.89], "A green cedar tree between two red stripes."],
  il: ["Israel", "Jerusalem", [35.22, 31.77], "A blue Star of David between two blue stripes. Jerusalem's status is disputed."],
  ps: ["Palestine", "Ramallah", [35.2, 31.9], "Jordan's flag without the star. The government sits in Ramallah and claims East Jerusalem as capital."],
  jo: ["Jordan", "Amman", [35.95, 31.96], "Palestine's flag with a white star on the red triangle."],
  iq: ["Iraq", "Baghdad", [44.4, 33.34], "Red, white and black with green Arabic writing: God is great."],
  ir: ["Iran", "Tehran", [51.42, 35.69], "Green, white and red with a red emblem shaped like a tulip."],
  kw: ["Kuwait", "Kuwait City", [47.98, 29.37], "Green, white and red, with a black block cut at an angle on the left."],
  sa: ["Saudi Arabia", "Riyadh", [46.72, 24.69], "Green with the Islamic creed in white and a sword below it."],
  bh: ["Bahrain", "Manama", [50.59, 26.23], "Red with five white teeth. Qatar's is maroon and has nine."],
  qa: ["Qatar", "Doha", [51.53, 25.29], "Maroon with nine white teeth. Bahrain's is red and has five."],
  ae: ["United Arab Emirates", "Abu Dhabi", [54.4, 24.45], "A red bar next to green, white and black. Abu Dhabi, not Dubai."],
  om: ["Oman", "Muscat", [58.41, 23.58], "A red bar with a curved dagger in the corner, next to white, red and green."],
  ye: ["Yemen", "Sana'a", [44.21, 15.35], "Red, white and black with nothing on it. Egypt adds an eagle and Iraq adds writing."],

  // Caucasus and Central Asia
  ge: ["Georgia", "Tbilisi", [44.83, 41.69], "One big red cross and four small ones."],
  am: ["Armenia", "Yerevan", [44.51, 40.18], "Red, blue and apricot orange."],
  az: ["Azerbaijan", "Baku", [49.89, 40.38], "Blue, red and green with a crescent and star. Baku lies below sea level."],
  kz: ["Kazakhstan", "Astana", [71.45, 51.18], "An eagle flying under a yellow sun. The largest country without a coast."],
  uz: ["Uzbekistan", "Tashkent", [69.22, 41.26], "Blue, white and green with a crescent and twelve stars."],
  tm: ["Turkmenistan", "Ashgabat", [58.38, 37.95], "Five carpet patterns in a strip on green."],
  kg: ["Kyrgyzstan", "Bishkek", [74.59, 42.87], "A yellow sun on red. Its middle is the roof of a yurt."],
  tj: ["Tajikistan", "Dushanbe", [68.78, 38.54], "A crown under seven stars. Dushanbe means Monday."],

  // South Asia
  in: ["India", "New Delhi", [77.22, 28.64], "Orange, white and green with a blue wheel of 24 spokes."],
  pk: ["Pakistan", "Islamabad", [73.04, 33.72], "Dark green with a white bar, a crescent and a star. Islamabad, not Karachi."],
  bd: ["Bangladesh", "Dhaka", [90.41, 23.71], "Japan's flag on green, with the disc a little to the left."],
  lk: ["Sri Lanka", "Sri Jayawardenepura Kotte", [79.89, 6.91], "A golden lion holding a sword. The official capital is a suburb of Colombo."],
  np: ["Nepal", "Kathmandu", [85.32, 27.7], "Two triangles, one on the other. The only national flag that isn't a rectangle."],
  bt: ["Bhutan", "Thimphu", [89.64, 27.47], "A white dragon across yellow and orange."],
  mv: ["Maldives", "Malé", [73.51, 4.18], "A white crescent on green with a thick red frame. The lowest country on Earth."],
  af: ["Afghanistan", "Kabul", [69.17, 34.53], "Black, red and green with a mosque in the middle. The Taliban fly a white flag instead."],

  // Southeast Asia
  th: ["Thailand", "Bangkok", [100.5, 13.75], "Red, white, blue, white, red. Costa Rica has the same stripes with blue outside."],
  vn: ["Vietnam", "Hanoi", [105.84, 21.02], "One yellow star on red. Hanoi, not Ho Chi Minh City."],
  id: ["Indonesia", "Jakarta", [106.85, -6.21], "Red over white, just like Monaco. Upside down it is Poland."],
  my: ["Malaysia", "Kuala Lumpur", [101.69, 3.14], "Stripes like the US flag, with a yellow crescent and star in the blue corner."],
  sg: ["Singapore", "Singapore", [103.85, 1.29], "Red over white with a crescent and five small stars."],
  ph: ["Philippines", "Manila", [120.98, 14.6], "A sun on a white triangle. In wartime the flag is flown with the red on top."],
  kh: ["Cambodia", "Phnom Penh", [104.92, 11.56], "The temple of Angkor Wat, in the middle."],
  la: ["Laos", "Vientiane", [102.6, 17.97], "A white moon over the blue Mekong river."],
  mm: ["Myanmar", "Naypyidaw", [96.13, 19.75], "Yellow, green and red with one huge white star. Naypyidaw, not Yangon."],
  bn: ["Brunei", "Bandar Seri Begawan", [114.94, 4.89], "Yellow with a white and a black diagonal under a red emblem."],
  tl: ["Timor-Leste", "Dili", [125.57, -8.56], "A tilted white star on a black triangle, then yellow, then red."],

  // East Asia
  cn: ["China", "Beijing", [116.4, 39.91], "One big yellow star and four small ones around it."],
  jp: ["Japan", "Tokyo", [139.69, 35.69], "A red sun on white."],
  kr: ["South Korea", "Seoul", [126.98, 37.57], "A red and blue circle with black bars in the four corners."],
  kp: ["North Korea", "Pyongyang", [125.75, 39.03], "A red star in a white disc, on red between two blue stripes."],
  mn: ["Mongolia", "Ulaanbaatar", [106.88, 47.91], "Red, blue, red with a golden symbol on the left. The coldest capital in the world."],
  tw: ["Taiwan", "Taipei", [121.53, 25.05], "Red with a white sun in the blue corner."],

  // North and Central America
  us: ["United States", "Washington, D.C.", [-77.04, 38.9], "50 stars for the states, 13 stripes for the first colonies. Not New York."],
  ca: ["Canada", "Ottawa", [-75.7, 45.41], "The red maple leaf. Ottawa, not Toronto."],
  mx: ["Mexico", "Mexico City", [-99.13, 19.43], "Italy's colours with an eagle eating a snake on a cactus."],
  gt: ["Guatemala", "Guatemala City", [-90.51, 14.64], "Light blue, white, light blue, standing up. The green bird is a quetzal."],
  bz: ["Belize", "Belmopan", [-88.77, 17.25], "Two men and a mahogany tree. The only country with people in the middle of its flag."],
  sv: ["El Salvador", "San Salvador", [-89.19, 13.69], "Blue, white, blue with a round emblem and its name written around it."],
  hn: ["Honduras", "Tegucigalpa", [-87.21, 14.08], "Blue, white, blue with five stars, like the five on a die."],
  ni: ["Nicaragua", "Managua", [-86.25, 12.13], "Blue, white, blue with a triangle. Look closely and there is a rainbow in it."],
  cr: ["Costa Rica", "San José", [-84.08, 9.93], "Blue, white, red, white, blue. Thailand has the same stripes with red outside."],
  pa: ["Panama", "Panama City", [-79.52, 8.98], "Four boxes: one red, one blue and two with a star."],

  // Caribbean
  cu: ["Cuba", "Havana", [-82.38, 23.13], "Blue and white stripes with one white star on a red triangle."],
  jm: ["Jamaica", "Kingston", [-76.79, 18], "A gold X on green and black. The only national flag without red, white or blue."],
  ht: ["Haiti", "Port-au-Prince", [-72.34, 18.54], "Blue over red with a palm tree and cannons in a white box."],
  do: ["Dominican Republic", "Santo Domingo", [-69.89, 18.47], "A white cross with red and blue corners. There is a Bible in the emblem."],
  bs: ["Bahamas", "Nassau", [-77.34, 25.06], "Turquoise sea, yellow sand and a black triangle."],
  bb: ["Barbados", "Bridgetown", [-59.62, 13.11], "The head of a broken trident on yellow, between two blue bands."],
  tt: ["Trinidad and Tobago", "Port of Spain", [-61.52, 10.67], "Red with a black diagonal edged in white. It lies just off Venezuela."],
  ag: ["Antigua and Barbuda", "Saint John's", [-61.84, 17.12], "A sun rising inside a big V."],
  dm: ["Dominica", "Roseau", [-61.39, 15.3], "A purple parrot in the middle. Hardly any other flag uses purple."],
  gd: ["Grenada", "Saint George's", [-61.75, 12.05], "A nutmeg on the left. The country is known as the Spice Isle."],
  kn: ["Saint Kitts and Nevis", "Basseterre", [-62.72, 17.3], "Two white stars on a black diagonal. The smallest country in the Americas."],
  lc: ["Saint Lucia", "Castries", [-61.01, 14], "A pointed triangle on light blue, for the twin peaks called the Pitons."],
  vc: ["Saint Vincent and the Grenadines", "Kingstown", [-61.23, 13.16], "Three green diamonds that form a V for Vincent."],

  // South America
  br: ["Brazil", "Brasília", [-47.93, -15.78], "A starry night sky in a yellow diamond. Brasília, not Rio."],
  ar: ["Argentina", "Buenos Aires", [-58.38, -34.61], "Light blue, white, light blue, and a sun with a face."],
  cl: ["Chile", "Santiago", [-70.65, -33.46], "White over red with one star in a blue corner. Texas has a very similar flag."],
  co: ["Colombia", "Bogotá", [-74.08, 4.61], "Yellow fills the top half, over blue and red. No emblem, no stars."],
  pe: ["Peru", "Lima", [-77.03, -12.04], "Red, white, red, standing up."],
  ve: ["Venezuela", "Caracas", [-66.88, 10.49], "Yellow, blue and red in equal stripes, with an arc of eight stars."],
  ec: ["Ecuador", "Quito", [-78.52, -0.23], "Colombia's flag with a condor on it. The country is named after the equator."],
  bo: ["Bolivia", "Sucre", [-65.26, -19.03], "Red, yellow and green with an emblem. Sucre is the capital, but the government sits in La Paz."],
  py: ["Paraguay", "Asunción", [-57.65, -25.29], "Red, white and blue. The only national flag with a different emblem on the back."],
  uy: ["Uruguay", "Montevideo", [-56.19, -34.9], "Blue and white stripes with a sun that has a face, in the corner."],
  gy: ["Guyana", "Georgetown", [-58.16, 6.8], "A golden arrowhead pointing right. The only country in South America that speaks English."],
  sr: ["Suriname", "Paramaribo", [-55.17, 5.87], "Green, white, red, white, green with a yellow star. The official language is Dutch."],

  // Oceania
  au: ["Australia", "Canberra", [149.13, -35.28], "Six white stars, one of them big. Canberra, not Sydney."],
  nz: ["New Zealand", "Wellington", [174.78, -41.29], "Four red stars. Australia has six, and they are white."],
  pg: ["Papua New Guinea", "Port Moresby", [147.15, -9.48], "A yellow bird of paradise on red, white stars on black."],
  fj: ["Fiji", "Suva", [178.44, -18.14], "Light blue with the Union Jack and a shield with a lion on top."],
  sb: ["Solomon Islands", "Honiara", [159.95, -9.43], "Five white stars on blue, then a yellow diagonal and green."],
  vu: ["Vanuatu", "Port Vila", [168.31, -17.74], "A yellow Y on its side, holding a curled boar's tusk."],
  ws: ["Samoa", "Apia", [-171.77, -13.83], "Red with five white stars in a blue corner."],
  to: ["Tonga", "Nukuʻalofa", [-175.2, -21.14], "Red with a red cross in a white corner."],
  ki: ["Kiribati", "South Tarawa", [172.98, 1.33], "A bird over a sun rising from the sea. The only country in all four hemispheres."],
  fm: ["Micronesia", "Palikir", [158.16, 6.92], "Four white stars on light blue, one for each state."],
  mh: ["Marshall Islands", "Majuro", [171.38, 7.09], "An orange and a white ray crossing blue, under a star with 24 points."],
  pw: ["Palau", "Ngerulmud", [134.62, 7.5], "A yellow full moon on light blue, a little to the left."],
  nr: ["Naoero (Nauru)", "Yaren", [166.93, -0.55], "The yellow line is the equator and the star is the island, just south of it. Renamed in 2026."],
  tv: ["Tuvalu", "Funafuti", [179.19, -8.52], "The Union Jack on light blue, with nine yellow stars for nine islands."],

  // Northern Europe
  se: ["Sweden", "Stockholm", [18.07, 59.33], "A yellow cross on blue. Stockholm is built on 14 islands."],
  no: ["Norway", "Oslo", [10.75, 59.91], "Denmark's flag with a blue cross inside the white one."],
  dk: ["Denmark", "Copenhagen", [12.57, 55.68], "The first Nordic cross. All the others copied it."],
  fi: ["Finland", "Helsinki", [24.94, 60.17], "Blue for the lakes, white for the snow."],
  is: ["Iceland", "Reykjavik", [-21.9, 64.14], "Norway's flag with the red and the blue swapped."],
  ee: ["Estonia", "Tallinn", [24.75, 59.44], "Blue, black and white. The northernmost of the three Baltic states."],
  lv: ["Latvia", "Riga", [24.11, 56.95], "Dark red with a thin white stripe. The one in the middle of the Baltics."],
  lt: ["Lithuania", "Vilnius", [25.28, 54.69], "Yellow, green and red. The southernmost of the three Baltic states."],
  gb: ["United Kingdom", "London", [-0.13, 51.51], "The crosses of England, Scotland and Ireland in one. Wales is missing."],
  ie: ["Ireland", "Dublin", [-6.25, 53.33], "Green, white and orange. Côte d'Ivoire has it the other way round."],

  // Western Europe
  fr: ["France", "Paris", [2.35, 48.85], "Blue, white and red, standing up."],
  de: ["Germany", "Berlin", [13.41, 52.52], "Black, red and gold, lying down."],
  nl: ["Netherlands", "Amsterdam", [4.89, 52.37], "Red, white and dark blue. The government sits in The Hague."],
  be: ["Belgium", "Brussels", [4.35, 50.85], "Black, yellow and red, standing up. Germany has them lying down."],
  lu: ["Luxembourg", "Luxembourg City", [6.13, 49.61], "The Dutch flag with a lighter blue."],
  at: ["Austria", "Vienna", [16.37, 48.21], "Red, white, red, in three equal stripes."],
  ch: ["Switzerland", "Bern", [7.45, 46.95], "A white cross on red. The real flag is square. Bern, not Zurich or Geneva."],
  li: ["Liechtenstein", "Vaduz", [9.52, 47.14], "Blue over red with a gold crown, added after it met Haiti's flag at the 1936 Olympics."],
  mc: ["Monaco", "Monaco", [7.42, 43.73], "Red over white, just like Indonesia."],

  // Southern Europe
  es: ["Spain", "Madrid", [-3.7, 40.42], "Red, yellow, red, with a yellow stripe twice as tall."],
  pt: ["Portugal", "Lisbon", [-9.13, 38.72], "Green and red with a sailor's globe behind the shield."],
  it: ["Italy", "Rome", [12.51, 41.89], "Green, white and red, standing up."],
  gr: ["Greece", "Athens", [23.73, 37.98], "Nine stripes, said to stand for the nine syllables of Freedom or Death."],
  mt: ["Malta", "Valletta", [14.51, 35.9], "White and red with the George Cross, a medal the whole island won in 1942."],
  ad: ["Andorra", "Andorra la Vella", [1.52, 42.51], "Romania's colours with a coat of arms. High up between France and Spain."],
  sm: ["San Marino", "San Marino", [12.45, 43.94], "White over light blue with three towers. Italy surrounds it."],
  va: ["Vatican City", "Vatican City", [12.45, 41.9], "Yellow and white with the crossed keys. The smallest country in the world."],

  // Eastern Europe
  pl: ["Poland", "Warsaw", [21.01, 52.23], "White over red. Upside down it is Indonesia."],
  cz: ["Czechia", "Prague", [14.42, 50.09], "White over red with a blue triangle."],
  sk: ["Slovakia", "Bratislava", [17.11, 48.15], "White, blue and red with a double cross. Bratislava borders two other countries."],
  hu: ["Hungary", "Budapest", [19.04, 47.5], "Red, white and green, lying down."],
  ua: ["Ukraine", "Kyiv", [30.52, 50.45], "Blue sky over yellow wheat."],
  by: ["Belarus", "Minsk", [27.57, 53.9], "Red over green with a woven pattern down the left side."],
  md: ["Moldova", "Chișinău", [28.86, 47.01], "Romania's flag with an eagle on it."],
  ro: ["Romania", "Bucharest", [26.11, 44.43], "Blue, yellow and red. Chad's flag is almost the same."],
  bg: ["Bulgaria", "Sofia", [23.32, 42.7], "Russia's flag with green in place of the blue."],
  ru: ["Russia", "Moscow", [37.62, 55.75], "White, blue and red. The largest country in the world."],

  // Balkans
  hr: ["Croatia", "Zagreb", [15.98, 45.81], "The red and white chessboard."],
  si: ["Slovenia", "Ljubljana", [14.51, 46.05], "White, blue and red with a mountain on the shield."],
  ba: ["Bosnia and Herzegovina", "Sarajevo", [18.36, 43.85], "A yellow triangle, roughly the shape of the country, and a row of stars."],
  rs: ["Serbia", "Belgrade", [20.47, 44.8], "Red, blue and white with a white two-headed eagle under a crown."],
  me: ["Montenegro", "Podgorica", [19.26, 42.44], "A golden two-headed eagle on red, with a golden frame."],
  xk: ["Kosovo", "Pristina", [21.17, 42.67], "A golden map of the country under six stars."],
  mk: ["North Macedonia", "Skopje", [21.43, 42], "A yellow sun with rays that reach every edge."],
  al: ["Albania", "Tirana", [19.82, 41.33], "A black two-headed eagle on red."],
};

// view is where the globe looks: longitude, latitude and radius in degrees.
// A name with the: true needs that word in a sentence.
export const CONTINENTS = [
  { id: "africa", name: "Africa", view: [18, 2, 40] },
  { id: "americas", name: "Americas", the: true, view: [-78, 8, 66] },
  { id: "asia", name: "Asia", view: [84, 27, 50] },
  { id: "europe", name: "Europe", view: [18, 54, 24] },
  { id: "oceania", name: "Oceania", view: [163, -16, 37] },
];

// Small areas to learn one at a time. The best known countries come first.
// prettier-ignore
export const AREAS = [
  { id: "north-africa", name: "North Africa", continent: "africa", view: [15, 25, 21], codes: "eg ma dz tn ly sd" },
  { id: "west-africa", name: "West Africa", continent: "africa", view: [-4.5, 14, 17.5], codes: "ng gh sn ci ml bf ne bj tg gn gw sl lr gm cv mr" },
  { id: "central-africa", name: "Central Africa", continent: "africa", view: [18, 4, 18], codes: "cd cm td cg ga cf gq st" },
  { id: "east-africa", name: "East Africa", continent: "africa", view: [38, 3.5, 15.5], codes: "ke et tz ug rw so ss er dj bi" },
  { id: "southern-africa", name: "Southern Africa", continent: "africa", view: [25.5, -20, 17], codes: "za zw na bw zm mz ao mw ls sz" },
  { id: "indian-ocean", name: "Indian Ocean", the: true, continent: "africa", view: [50, -14.5, 12.5], codes: "mg mu sc km" },
  { id: "north-america", name: "North and Central America", continent: "americas", view: [-97, 40, 40], codes: "us ca mx cr pa gt ni hn sv bz" },
  { id: "caribbean", name: "Caribbean", the: true, continent: "americas", view: [-71.5, 18, 13], codes: "cu jm ht do bs bb tt gd lc ag dm vc kn" },
  { id: "south-america", name: "South America", continent: "americas", view: [-60, -21, 36], codes: "br ar cl co pe ve ec bo uy py gy sr" },
  { id: "middle-east", name: "Middle East", the: true, continent: "asia", view: [44.5, 27, 17], codes: "tr sa ir iq ae il jo lb sy qa kw ye om bh cy ps" },
  { id: "central-asia", name: "Caucasus and Central Asia", the: true, continent: "asia", view: [64, 44, 18], codes: "kz ge am az uz tm kg tj" },
  { id: "south-asia", name: "South Asia", continent: "asia", view: [77.5, 20, 20], codes: "in pk bd np lk af mv bt" },
  { id: "southeast-asia", name: "Southeast Asia", continent: "asia", view: [115.5, 8, 25], codes: "th vn id my ph sg kh la mm bn tl" },
  { id: "east-asia", name: "East Asia", continent: "asia", view: [111, 36, 28], codes: "cn jp kr kp mn tw" },
  { id: "oceania", name: "Oceania", continent: "oceania", view: [163, -16, 37], codes: "au nz fj pg ws to sb vu fm ki pw mh tv nr" },
  { id: "northern-europe", name: "Northern Europe", continent: "europe", view: [7, 61, 13.5], codes: "se no dk fi gb ie is ee lv lt" },
  { id: "western-europe", name: "Western Europe", continent: "europe", view: [6.5, 48.5, 7], codes: "fr de nl be at ch lu mc li" },
  { id: "southern-europe", name: "Southern Europe", continent: "europe", view: [9, 40.5, 14], codes: "es it pt gr mt va sm ad" },
  { id: "eastern-europe", name: "Eastern Europe", continent: "europe", view: [30, 51, 13], codes: "pl ua ro cz hu bg ru sk by md" },
  { id: "balkans", name: "Balkans", the: true, continent: "europe", view: [18.5, 43.3, 4.8], codes: "hr rs al ba si mk me xk" },
].map((area) => ({ ...area, codes: area.codes.split(" ") }));

// Names that need "the" in a sentence
export const THE = new Set(
  "gm cg cf km sc ae mv ph us do bs mh sb nl gb".split(" "),
);

// Flags that are easy to mix up. They make better wrong answers.
export const LOOKALIKES = [
  "ro td md ad",
  "id mc pl sg",
  "ie ci it",
  "ml gn sn cm",
  "gh bo et gn",
  "au nz fj tv",
  "nl lu fr hr py",
  "ru si sk rs bg",
  "no is dk gb",
  "co ve ec",
  "sv ni hn gt ar",
  "eg sy iq ye sd",
  "jo ps kw ae sd",
  "qa bh",
  "tr tn",
  "in ne ie",
  "lv at pe",
  "us lr my",
  "th cr kp",
  "mx it hu ir bg tj",
  "de be",
  "jp bd pw",
  "fm so",
  "bj gw mg",
  "tz na cg cd kn tt sb",
  "ke ss mw",
  "ge ch dk to",
  "se ua",
  "ws tw",
  "cn vn ma",
  "uy gr",
  "uz az",
  "am co mu",
  "ga sl",
].map((codes) => codes.split(" "));

// Pairs nobody can tell apart at this size. Never offer both.
export const TWINS = { ro: "td", td: "ro", id: "mc", mc: "id" };
