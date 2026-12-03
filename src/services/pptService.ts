import pptxgen from "pptxgenjs";
import { PatientDetails, UploadedFile } from "../types";

export async function generatePresentation(details: PatientDetails, files: UploadedFile[]) {
  const pptx = new pptxgen();

  pptx.layout = "LAYOUT_16x9";

  // Slide 1: Title & Patient Info
  const slide1 = pptx.addSlide();
  
  slide1.addText("Surgical Case Report", {
    x: 0.5, y: 0.5, w: "90%", h: 1, fontSize: 36, bold: true, color: "1e3a8a"
  });

  const infoText = [
    { text: "Name: ", options: { bold: true } }, { text: `${details.name || 'N/A'}\n` },
    { text: "Date of Surgery: ", options: { bold: true } }, { text: `${details.dateOfSurgery || 'N/A'}\n` },
    { text: "Age: ", options: { bold: true } }, { text: `${details.age || 'N/A'}\n` },
    { text: "Sex: ", options: { bold: true } }, { text: `${details.sex || 'N/A'}\n` },
    { text: "Diagnosis: ", options: { bold: true } }, { text: `${details.diagnosis || 'N/A'}\n` },
    { text: "Surgery Done: ", options: { bold: true } }, { text: `${details.surgeryDone || 'N/A'}\n` }
  ];

  slide1.addText(infoText, {
    x: 0.5, y: 2, w: "90%", h: 4, fontSize: 18, color: "333333", lineSpacing: 30
  });

  // Helper to add images to a slide
  const addImageSlide = async (title: string, categoryFiles: UploadedFile[]) => {
    const categoryImages = categoryFiles.filter(f => !f.isPdf);
    
    // Always create at least one slide for the category
    const slide = pptx.addSlide();
    slide.addText(title, {
      x: 0.5, y: 0.3, w: "90%", h: 0.8, fontSize: 24, bold: true, color: "1e3a8a"
    });

    if (categoryImages.length === 0) {
      slide.addText("No images available", {
        x: 0.5, y: 2.5, w: "90%", h: 1, fontSize: 18, color: "999999", italic: true, align: "center"
      });
      return;
    }

    // Simple layout logic for up to 4 images per slide
    const maxImages = 4;
    const imagesToShow = categoryImages.slice(0, maxImages);
    
    const positions = [
      { x: 0.5, y: 1.5, w: 4.5, h: 2.5 },
      { x: 5.5, y: 1.5, w: 4.5, h: 2.5 },
      { x: 0.5, y: 4.5, w: 4.5, h: 2.5 },
      { x: 5.5, y: 4.5, w: 4.5, h: 2.5 },
    ];

    for (let i = 0; i < imagesToShow.length; i++) {
      const img = imagesToShow[i];
      const base64 = await fileToBase64(img.file);
      slide.addImage({
        data: base64,
        x: positions[i].x,
        y: positions[i].y,
        w: positions[i].w,
        h: positions[i].h,
        sizing: { type: "contain", w: positions[i].w, h: positions[i].h }
      });
    }

    // If more than 4 images, add another slide
    if (categoryImages.length > maxImages) {
       await addImageSlide(`${title} (Cont.)`, categoryImages.slice(maxImages));
    }
  };

  // Slide 2: Pre-op photos & investigations
  const preOpImages = files.filter(img => img.category === 'pre-op');
  await addImageSlide("Pre-Op X-rays, Clinical Photos & Investigations", preOpImages);

  // Slide 3: Intra-op photos
  const intraOpImages = files.filter(img => img.category === 'intra-op');
  await addImageSlide("Intra-Op X-rays & Clinical Photos", intraOpImages);

  // Slide 4: Post-op photos
  const postOpImages = files.filter(img => img.category === 'post-op');
  await addImageSlide("Post-Op X-rays & Clinical Photos", postOpImages);

  // Save the presentation
  const fileName = `Case_Report_${details.name ? details.name.replace(/ /g, '_') : 'Unknown'}.pptx`;
  pptx.writeFile({ fileName });
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}
