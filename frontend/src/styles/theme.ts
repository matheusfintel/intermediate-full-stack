/**
 * Design System Theme
 * @description This is the main theme for the application. It contains all the colors, typography, spacers, and border radius used in the application.
 * All changes to the theme should be consulted with the design team and should be reflected in the design system.
 * @reference: https://www.figma.com/design/9X4jcAzE2P1H5uB7x4bJCq/v.2-Design-System?node-id=125-22&t=alAwDtFpqZHEXv7E-1
 * @protected this theme should not be modified
 * @example Example usage for color: theme.colors.primary.accent[500]
 * @example Example usage for typography:
 * theme.typography.title.heading.fontFamily
 * theme.typography.title.heading.fontSize
 */
export const theme = Object.freeze({
  colors: {
    brand: {
      primary: {
        accent: {
          700: '#7C522C',
          600: '#B97A41',
          500: '#F18F6B',
          400: '#F7A357',
          300: '#F9BA81',
          200: '#FBD1AB',
          100: '#FDE8D5',
        },
        bold: {
          600: '#794041',
          500: '#B65F61',
          400: '#F27F81',
          300: '#F59FA1',
          200: '#F9BFC0',
          100: '#FCDFE0',
        },
      },
      secondary: {
        700: '#001635',
        600: '#00214F',
        500: '#002C69',
        400: '#4A5885',
        300: '#40618F',
        200: '#8096B4',
        100: '#BFCADA',
      },
    },
    basic: {
      0: '#000000',
      1: '#FFFFFF',
    },
    neutral: {
      base: {
        900: '#1E1E1E',
        800: '#525252',
        700: '#878787',
        600: '#9B9B9B',
        500: '#B9B9B9',
        400: '#CECECE',
        300: '#D9DADB',
        200: '#F3F4F6',
        100: '#FAFAFB',
      },
      contrast: {
        1000: '#384264',
        900: '#3A5586',
        800: '#7782A4',
        700: '#A5ACC2',
        600: '#D2D5E1',
        500: '#C5CFEF',
        400: '#DBE1FE',
        300: '#E4E9FE',
        200: '#EDF0FF',
        100: '#F6F8FF',
      },
    },
    accent: {
      success: {
        800: '#02542D',
        700: '#238754',
        600: '#289B60',
        500: '#39DE89',
        400: '#5BE49D',
        300: '#8CECBB',
        200: '#AEF1CF',
        100: '#EBFCF3',
      },
      danger: {
        600: '#A1211D',
        500: '#E62F29',
        400: '#EA524D',
        300: '#F18683',
        200: '#F5AAA7',
        100: '#FFD0CE',
        50: '#FDEAEA',
      },
      alert: {
        800: '#401B01',
        700: '#9C792A',
        600: '#B38B30',
        500: '#FFC645',
        400: '#FFD065',
        300: '#FFDE93',
        200: '#FFE8B3',
        100: '#FFF9EC',
      },
    },
    gradient: {
      primary: {
        default: `linear-gradient(80deg, #F7A357 3.63%, #F27F81 100%)`,
        hover: `linear-gradient(80deg, #F7A357 22.91%, #F27F81 90.36%)`,
      },
      secondary: {
        default: `linear-gradient(80deg, #002C69 3.63%, #4A5885 100%)`,
        hover: '#002C69',
      },
    },
  },
  typography: {
    title: {
      page: {
        fontFamily: 'poppinsRegular',
        fontSize: '32px',
        lineHeight: '120%',
        fontWeight: '400',
        color: '#002C69',
      },
      heading: {
        fontFamily: 'poppinsSemibold',
        fontSize: '24px',
        lineHeight: '120%',
        letterSpacing: '-0.48px',
        color: '#002C69',
      },
      subHeading: {
        fontFamily: 'poppinsRegular',
        fontSize: '18px',
        lineHeight: '120%',
        fontWeight: '400',
        color: '#002C69',
      },
    },
    body: {
      strong: {
        fontFamily: 'figTreeSemibold',
        fontSize: '16px',
        lineHeight: '140%',
        color: '#002C69',
      },
      base: {
        fontFamily: 'figTreeRegular',
        fontSize: '16px',
        lineHeight: '140%',
        fontWeight: '400',
        color: '#002C69',
      },
      emphasis: {
        fontFamily: 'figTreeRegular',
        fontSize: '16px',
        lineHeight: '140%',
        fontWeight: '400',
        fontStyle: 'italic',
        color: '#002C69',
      },
      link: {
        fontFamily: 'figTreeRegular',
        fontSize: '16px',
        lineHeight: '140%',
        fontWeight: '400',
        textDecoration: 'underline',
        color: '#002C69',
      },
      small: {
        fontFamily: 'figTreeRegular',
        fontSize: '14px',
        lineHeight: '140%',
        fontWeight: '400',
        color: '#002C69',
      },
      smallStrong: {
        fontFamily: 'figTreeSemibold',
        fontSize: '14px',
        lineHeight: '140%',
        color: '#002C69',
      },
      extraSmall: {
        fontFamily: 'figTreeRegular',
        fontSize: '10px',
        lineHeight: '140%',
        fontWeight: '500',
        color: '#002C69',
      },
    },
    singleLine: {
      buttons: {
        fontFamily: 'figTreeMedium',
        fontSize: '16px',
        lineHeight: '100%',
        fontWeight: '500',
        color: '#002C69',
      },
      buttonsSmall: {
        fontFamily: 'figTreeMedium',
        fontSize: '14px',
        lineHeight: '100%',
        fontWeight: '600',
        color: '#002C69',
      },
      labels: {
        fontFamily: 'figTreeRegular',
        fontSize: '14px',
        lineHeight: '100%',
        fontWeight: '400',
        color: '#525252',
        textTransform: 'capitalize' as const,
      },
    },
  },
  borderRadius: {
    small: '4px',
    base: '8px',
    large: '16px',
    full: '9999px',
  },
  spacing: {
    gap: {
      positive: {
        100: '4px',
        200: '8px',
        300: '12px',
        400: '16px',
        600: '24px',
        1600: '64px',
      },
      negative: {
        100: '-4px',
        200: '-8px',
        300: '-12px',
        400: '-16px',
        600: '-24px',
        1600: '-64px',
      },
    },
    padding: {
      component: {
        100: '4px',
        200: '8px',
        300: '12px',
        400: '16px',
        600: '24px',
        800: '32px',
      },
      section: {
        800: '32px',
        1600: '64px',
        2400: '96px',
        4000: '160px',
      },
    },
  },
});

export type ThemeType = typeof theme;
