import React from "react";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";

interface KiteLogoProps {
  size?: number;
}

/** Angrezzo smiling kite mascot (from assets/angrezzo-kite-transparent.svg). */
export function KiteLogo({ size = 96 }: KiteLogoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <G rotation={10} origin="256, 230">
        <Path
          d="M256 54L402 220L256 408L110 220Z"
          fill="#5BC8F5"
          stroke="#5BC8F5"
          strokeWidth={24}
          strokeLinejoin="round"
        />
        <Path d="M256 54L402 220H256Z" fill="#8EDBFA" />
        <Ellipse cx={212} cy={215} rx={31} ry={38} fill="#FFFFFF" />
        <Ellipse cx={300} cy={215} rx={31} ry={38} fill="#FFFFFF" />
        <Circle cx={219} cy={221} r={18} fill="#0B1F4D" />
        <Circle cx={293} cy={221} r={18} fill="#0B1F4D" />
        <Circle cx={225} cy={213} r={6} fill="#FFFFFF" />
        <Circle cx={299} cy={213} r={6} fill="#FFFFFF" />
        <Path
          d="M218 275q38 48 76 0z"
          fill="#0B1F4D"
          stroke="#0B1F4D"
          strokeWidth={10}
          strokeLinejoin="round"
        />
        <Path
          d="M256 418q-35 28 0 45t-8 40"
          fill="none"
          stroke="#5BC8F5"
          strokeWidth={8}
          strokeLinecap="round"
        />
        <Path
          d="M258 454l34-18v36zM258 454l-34-18v36z"
          fill="#FFB52E"
        />
      </G>
    </Svg>
  );
}
