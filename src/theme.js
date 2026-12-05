// Strawberry Candycore design system — every color, font and size in the app comes from here.
export const colors = {
  strawberry: '#FF1689', // primary actions
  bubblegum: '#FF65B5', // secondary accents
  cottonCandy: '#FFA8D5', // decorative surfaces, borders
  pinkMilk: '#FFD6E9', // secondary backgrounds
  vanilla: '#FFF0F6', // main background
  raspberry: '#C9006B', // headings & readable text
  raspberrySoft: '#D0458A', // secondary text
  white: '#FFFFFF',
  glossy: 'rgba(255,255,255,0.26)',
};

export const gradients = {
  background: [colors.vanilla, '#FFE4F0'],
  primary: ['#FF99CC', '#FF2A95', '#FF007F'],
  secondary: [colors.bubblegum, '#F2338F'],
  soft: [colors.white, colors.vanilla],
  savingsCard: ['#FFBAFF', '#FF3DAB', '#E60073'],
  orchid: '#FFBAFF',
};

export const fonts = {
  display: 'Fredoka_700Bold',
  heading: 'Fredoka_600SemiBold',
  body: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
};

export const radius = { sm: 14, md: 20, lg: 28, pill: 999 };
export const space = { xs: 6, sm: 10, md: 16, lg: 22, xl: 30 };
export const NAV_HEIGHT = 64;

export const shadow = {
  shadowColor: '#FF1689',
  shadowOpacity: 0.3,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 12 },
  elevation: 8,
};

export const softShadow = {
  shadowColor: '#E00F78',
  shadowOpacity: 0.1,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
};

export const card = {
  backgroundColor: '#FFFFFF',
  borderRadius: 28,
  borderWidth: 2,
  borderColor: '#FFFFFF',
  shadowColor: '#FF65B5',
  shadowOpacity: 0.16,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: 10 },
  elevation: 5,
};

// Product category → MaterialCommunityIcons name
export const categoryIcon = {
  razor: 'razor-double-edge',
  shaving_cream: 'lotion-outline',
  deodorant: 'spray',
  body_wash: 'shower',
  shampoo: 'bottle-tonic',
  conditioner: 'bottle-tonic-plus',
  lotion: 'lotion',
  other: 'bottle-tonic-outline',
};
