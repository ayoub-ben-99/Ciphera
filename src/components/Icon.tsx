import {
  RiArrowRightLine,
  RiCheckLine,
  RiCloseLine,
  RiEyeLine,
  RiEyeOffLine,
  RiFileCopyLine,
  RiGithubFill,
  RiGlobalLine,
  RiHeartFill,
  RiHeartLine,
  RiLockLine,
  RiMoonLine,
  RiRefreshLine,
  RiShieldCheckLine,
  RiSunLine,
} from "@remixicon/react";

const icons = {
  arrow: RiArrowRightLine,
  check: RiCheckLine,
  close: RiCloseLine,
  copy: RiFileCopyLine,
  eye: RiEyeLine,
  "eye-off": RiEyeOffLine,
  github: RiGithubFill,
  globe: RiGlobalLine,
  heart: RiHeartLine,
  "heart-fill": RiHeartFill,
  lock: RiLockLine,
  moon: RiMoonLine,
  refresh: RiRefreshLine,
  shield: RiShieldCheckLine,
  sun: RiSunLine,
} as const;

export function Icon({ name }: { name: keyof typeof icons }) {
  const RemixIcon = icons[name];
  return <RemixIcon className="size-[18px] shrink-0" aria-hidden="true" />;
}
