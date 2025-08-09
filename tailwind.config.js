/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    screens: {
      'sb': { max: '30px' },
      'mb': { min: '30px', max: '800px' },
      'tb': { min: '801px', max: '1024px' },
      'lp': { min: '1025px', max: '1660px' },
      'ds': { min: '1661px' },
      'sh': { raw: '(max-height: 600px)' },
    },
    fontFamily: {
      display: ["Oswald", "Space Grotesk", "PT Sans", "sans-serif"],
      body: ["Poppins", "sans-serif"],
    },
    extend: {
      backgroundColor: {
        "main-bg": "#e7e7e7",
        "main-d-bg": "#0a192f",
        "secondary-bg": "whitesmoke",
        "secondary-d-bg": "#293042",
        "light-gray": "lightgray",
        "btn-l-bg": "cornflowerblue",
      },
      borderColor: {
        color: "rgba(0, 0, 0, 0.1)",
      },
    },
  },
  plugins: [],
};
