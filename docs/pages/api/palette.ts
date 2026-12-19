import { NextApiRequest, NextApiResponse } from 'next';
import { generatePaletteCss } from '@/utils/generatePaletteCss';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { color, theme } = req.query;

    // Validate inputs
    if (!color || typeof color !== 'string') {
      return res.status(400).json({ error: 'Color parameter is required' });
    }

    // Check if theme is valid
    const themeIsDefault = ['light', null, undefined].includes(theme as string | null | undefined);

    // Generate CSS content
    const cssContent = generatePaletteCss(color as string, themeIsDefault);

    // Set appropriate headers for CSS content
    res.setHeader('Content-Type', 'text/css');
    res.status(200).send(cssContent);
  } catch (error) {
    console.error('Error generating palette SCSS:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
