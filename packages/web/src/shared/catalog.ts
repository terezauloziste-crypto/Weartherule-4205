export const sizes = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'] as const;
export const delivery = 89;
export const freeDelivery = 2500;
export const products = [
  { id: 'crazy-girlfriend', name: "Don't Talk to Me", print: 'DON’T TALK TO ME I HAVE A CRAZY GIRLFRIEND', kind: 'tricka', image: 'girlfriend', price: 899, tag: 'BESTSELLER' },
  { id: 'plans-tomorrow', name: "Don't Party With Me", print: 'DON’T PARTY WITH ME IF YOU HAVE PLANS TOMORROW', kind: 'tricka', image: 'party', price: 899, tag: '' },
  { id: 'too-slavic', name: 'Too Slavic', print: 'I’M TOO SLAVIC FOR THIS SHIT', kind: 'tricka', image: 'slavic', price: 899, tag: 'BESTSELLER' },
  { id: 'bad-choices', name: 'Bad Choices', print: 'BAD CHOICES MAKE GOOD STORIES', kind: 'mikiny', image: 'choices', price: 1499, tag: 'NOVINKA' },
  { id: 'need-a-problem', name: 'Need a Problem?', print: 'IF YOU NEED A PROBLEM I’M HERE', kind: 'tricka', image: 'problem', price: 899, tag: '' },
  { id: 'too-much', name: 'If I’m Too Much', print: 'IF I’M TOO MUCH GO FIND LESS', kind: 'tricka', image: 'too-much', price: 899, tag: '' },
  { id: 'red-flag', name: 'Red Flag', print: 'RED FLAG.', kind: 'mikiny', image: 'red-flag', price: 1499, tag: '' },
  { id: 'cold-weather', name: 'Colder Attitude', print: 'COLD WEATHER, COLDER ATTITUDE', kind: 'mikiny', image: 'cold', price: 1499, tag: 'NOVINKA' },
] as const;
export type Product = typeof products[number];
export const productById = (id: string): Product | undefined => products.find(p => p.id === id);
