import type { Product } from './catalog';
import { sizes } from './catalog';

export const colors = {
  bila: {name:'Bílá', hex:'#fbfaf2'}, cerna: {name:'Černá', hex:'#242423'}, vinova: {name:'Vínová', hex:'#652434'},
  bezova: {name:'Béžová', hex:'#cbb28d'}, 'tmave-seda': {name:'Tmavě šedá', hex:'#555452'}, kremova: {name:'Krémová', hex:'#e8ddc8'}, seda: {name:'Šedá', hex:'#a8a7a5'},
} as const;
export const colorCodes = ['bila','cerna','vinova','bezova','tmave-seda','kremova','seda'] as const;
export type Color = typeof colorCodes[number];
export type Size = typeof sizes[number];
type Variant = {photo:string;available:readonly Size[]};
type Reference = {handle:string;model:string;blackModel?:string;variants:Partial<Record<Color,Variant>>};
export const reference: Record<Product['id'],Reference> = {
  'bad-choices': {handle:'bad-choices-make-good-stories-hoodie', model:'reference/choices-2', variants:{'bila': {photo:'reference/choices-1', available:["XS","S","M","L","XL","2XL","3XL"]}, 'cerna': {photo:'reference/choices-3', available:["XS","S","M","L","XL","2XL","3XL"]}, 'vinova': {photo:'reference/choices-4', available:["XS","S","M","L","XL","2XL","3XL"]}, 'bezova': {photo:'reference/choices-5', available:["XS","S","M","L","XL","2XL","3XL"]}, 'tmave-seda': {photo:'reference/choices-6', available:["XS","S","M","L","XL","2XL","3XL"]}}},
  'cold-weather': {handle:'cold-weather-colder-attitude-hoodie', model:'reference/cold-2', variants:{'bila': {photo:'reference/cold-1', available:["XS","S","M","L","XL","2XL","3XL"]}, 'cerna': {photo:'reference/cold-3', available:["XS","S","M","L","XL","2XL","3XL"]}}},
  'crazy-girlfriend': {handle:'dont-talk-to-me-i-have-a-crazy-girlfriend', model:'reference/girlfriend-2', variants:{'bila': {photo:'reference/girlfriend-1', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}, 'cerna': {photo:'reference/girlfriend-3', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}}},
  'plans-tomorrow': {handle:'dont-party-with-me-if-you-have-plans-tomorrow', model:'reference/party-3', variants:{'bila': {photo:'reference/party-1', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}, 'cerna': {photo:'reference/party-2', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}}},
  'need-a-problem': {handle:'if-you-need-a-problem-im-here', model:'reference/problem-2', variants:{'bila': {photo:'reference/problem-1', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}, 'cerna': {photo:'reference/problem-3', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}, 'kremova': {photo:'reference/problem-4', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}, 'seda': {photo:'reference/problem-5', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}}},
  'red-flag': {handle:'red-flag-hoodie', model:'reference/red-flag-3', variants:{'bila': {photo:'reference/red-flag-1', available:["XS","S","M","L","XL","2XL","3XL"]}, 'cerna': {photo:'reference/red-flag-2', available:["XS","S","M","L","XL","2XL","3XL"]}, 'vinova': {photo:'reference/red-flag-4', available:["XS","S","M","L","XL","2XL","3XL"]}, 'tmave-seda': {photo:'reference/red-flag-6', available:["XS","S","M","L","XL","2XL","3XL"]}, 'bezova': {photo:'reference/red-flag-5', available:["XS","S","M","L","XL","2XL","3XL"]}}},
  'too-slavic': {handle:'im-too-slavic-for-this-shit', model:'reference/slavic-3', variants:{'bila': {photo:'reference/slavic-1', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}, 'cerna': {photo:'reference/slavic-2', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}}},
  'too-much': {handle:'if-i-m-too-much-go-find-less', model:'reference/too-much-2', blackModel:'reference/too-much-4', variants:{'bila': {photo:'reference/too-much-1', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}, 'cerna': {photo:'reference/too-much-3', available:["XS","S","M","L","XL","2XL","3XL","4XL","5XL"]}}},
};
export const shopVariant = (product:Product, color:Color) => reference[product.id].variants[color];
export const referenceLink = (product:Product) => `https://nofltrs.com/products/${reference[product.id].handle}`;
export const hoodieMeasurements = [ ['S',116,57,68,57],['M',120,58,70,58],['L',124,59,72,59],['XL',128,60,74,60],['2XL',132,61,76,61],['3XL',136,62,78,62] ] as const;
export const teeMeasurements = [ ['XS',100,49,66,22.5],['S',104,51,68,23],['M',108,53,70,23.5],['L',112,55,72,24],['XL',116,57,74,24.5],['2XL',120,59,76,25],['3XL',124,61,78,25.5] ] as const;
