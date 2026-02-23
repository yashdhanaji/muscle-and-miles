import { Platform, TextStyle } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const typography = {
  largeTitle: {
    fontFamily,
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 41,
  } as TextStyle,
  title1: {
    fontFamily,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  } as TextStyle,
  title2: {
    fontFamily,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
  } as TextStyle,
  title3: {
    fontFamily,
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 25,
  } as TextStyle,
  headline: {
    fontFamily,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 22,
  } as TextStyle,
  body: {
    fontFamily,
    fontSize: 17,
    fontWeight: '400',
    lineHeight: 22,
  } as TextStyle,
  callout: {
    fontFamily,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 21,
  } as TextStyle,
  subhead: {
    fontFamily,
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 20,
  } as TextStyle,
  footnote: {
    fontFamily,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
  } as TextStyle,
  caption1: {
    fontFamily,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  } as TextStyle,
  caption2: {
    fontFamily,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 13,
  } as TextStyle,
} as const;
