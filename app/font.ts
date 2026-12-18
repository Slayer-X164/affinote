import { Cedarville_Cursive, Playfair_Display, Geist, Lobster, Anton, Patrick_Hand, Press_Start_2P } from "next/font/google";

export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
export const anton = Anton({
  weight:"400",
  subsets:["latin"],
  display:"swap"
})
export const cedarville = Cedarville_Cursive({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});
export const lobster = Lobster({
   weight: "400",
  subsets: ["latin"],
  display: "swap",
})
export const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});
export const patrickHand = Patrick_Hand({
  variable:"--font-patrick-hand",
  subsets:["latin"],
  display:"swap",
  weight:"400"
})

export const pressStart2P = Press_Start_2P({
  variable: "--font-press-start-2p",
  subsets: ["latin"],
  display: "swap",
  weight: "400"
});
