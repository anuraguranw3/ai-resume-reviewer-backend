import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";


export const extractResumeText = async (buffer: Buffer, mimetype: string): Promise<string> => {
    let extractedText = "";

    try {
        if (mimetype === "application/pdf") {
            const parser = new PDFParse({ data: buffer });

            try {
                const result = await parser.getText();
                extractedText = result.text;
            } finally {
                await parser.destroy();
            }
        }
        else if (mimetype ===
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
            const result = await mammoth.extractRawText({ buffer });
            extractedText = result.value;
        }
        else {
            throw new Error("Unsupported file format");
        }

        const cleanedText = extractedText
            .replace(/\s+/g, " ")
            .trim();

        if (!cleanedText) {
            throw new Error("Could not extract text from resume");
        }

        return cleanedText;

    } catch (error) {
        console.error("Resume parsing failed:", error);
        throw new Error("Failed to extract resume text");
    }
}