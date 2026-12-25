import { animate, domMax } from "motion/react";
import { setAnimate } from "@/components/reactbits/animate";

setAnimate((value, to, options) => animate<number>(value, to, options));

export default domMax;
