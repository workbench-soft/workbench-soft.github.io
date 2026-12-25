import { srOnly } from './sr-only.ts';

/** Always in the page, unlike the status line of a closed inspector. */
export const SaveAnnouncement = ({ text }: { text: string }) => (
  <output id="save-announcement" style={srOnly}>
    {text}
  </output>
);
