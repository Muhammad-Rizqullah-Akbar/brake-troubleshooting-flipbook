/**
 * Centralized attribution registry for DOCX-sourced images under `/assets/docx/`.
 * Each key maps the public asset path to the exact source label from the module manuscript.
 */
export const IMAGE_SOURCES: Record<string, string> = {
  '/assets/docx/image1.png': 'Sumber: Pro-Bolt Eu (t.t.)',
  '/assets/docx/image2.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image3.png': 'Sumber: M b2b Trade (t.t.)',
  '/assets/docx/image4.png': 'Sumber: Dreams Time (t.t.)',
  '/assets/docx/image5.png': 'Sumber: Wuling (2024)',
  '/assets/docx/image6.png': 'Sumber: Suzuki (2024)',
  '/assets/docx/image7.png': 'Sumber: Alibaba (t.t.)',
  '/assets/docx/image8.png': 'Sumber: Wuling (2024)',
  '/assets/docx/image9.png': 'Sumber: Kamien Brake (t.t.)',
  '/assets/docx/image10.png': 'Sumber: Wuling (2024)',
  '/assets/docx/image11.png': 'Sumber: Lrs Offread Parts (t.t.)',
  '/assets/docx/image12.png': 'Sumber: Lift Parts Warehouse (t.t.)',
  '/assets/docx/image13.png': 'Sumber: Ottokars (t.t.)',
  '/assets/docx/image15.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image16.png': 'Sumber: Astra Daihatsu (2023)',
  '/assets/docx/image17.png': 'Sumber: Mühendis Beyinler (2017)',
  '/assets/docx/image18.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image19.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image20.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image21.png': 'Sumber: Carmudi (2026)',
  '/assets/docx/image22.png': 'Sumber: Carmudi Indonesia (2026)',
  '/assets/docx/image23.png': 'Sumber: Wuling (2024)',
  '/assets/docx/image24.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image25.png': 'Sumber: Bassem Girgis (2015)',
  '/assets/docx/image26.png': 'Sumber: Wuling (2024)',
  '/assets/docx/image27.png': 'Sumber: Wuling (2023)',
  '/assets/docx/image28.png': 'Sumber: Wuling (2024)',
  '/assets/docx/image29.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image30.png': 'Sumber: Wuling (2021)',
  '/assets/docx/image31.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image32.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image33.png': 'Sumber: Suzuki (2024)',
  '/assets/docx/image34.png': 'Sumber: Dokumen Pribadi',
  '/assets/docx/image35.png': 'Sumber: Go Parts (t.t.)',
};

/**
 * Returns the attributed source label for a given image path, if registered.
 */
export function getImageSource(src: string): string | undefined {
  return IMAGE_SOURCES[src];
}
