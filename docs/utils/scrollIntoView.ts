import canUseDOM from 'dom-lib/canUseDOM';

export default function scrollIntoView(arg?: boolean | ScrollIntoViewOptions): void {
  if (!canUseDOM) {
    return;
  }

  if (location.hash) {
    try {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(arg);
    } catch (error) {
      console.log(error);
    }
  }
}
