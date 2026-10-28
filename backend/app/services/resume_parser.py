import io
import re
from typing import Tuple, Optional
import pdfplumber

class ResumeParseError(Exception):
    pass

class ResumeParser:
    @staticmethod
    def extract_text_from_bytes(file_bytes: bytes, filename: str) -> Tuple[str, int]:
        """
        Extract clean text from a PDF byte stream using pdfplumber.
        Returns (extracted_text, page_count).
        Raises ResumeParseError if file is empty, invalid, or scanned image-only with no extractable text.
        """
        if not file_bytes or len(file_bytes) == 0:
            raise ResumeParseError("The uploaded PDF file is empty.")

        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                page_count = len(pdf.pages)
                if page_count == 0:
                    raise ResumeParseError("The PDF contains no pages.")

                extracted_pages = []
                for i, page in enumerate(pdf.pages):
                    page_text = page.extract_text()
                    if page_text:
                        extracted_pages.append(page_text)

                combined_text = "\n\n".join(extracted_pages).strip()
                
                # Check if file has any extractable text (e.g. not a scanned image PDF)
                if not combined_text or len(combined_text) < 30:
                    raise ResumeParseError(
                        "No extractable text was found in the PDF. The file may be a scanned image or empty. "
                        "Please upload a text-based PDF or enter your skills manually."
                    )

                # Normalize extra whitespace
                cleaned_text = re.sub(r'[ \t]+', ' ', combined_text)
                cleaned_text = re.sub(r'\n{3,}', '\n\n', cleaned_text)
                return cleaned_text, page_count

        except ResumeParseError:
            raise
        except Exception as e:
            raise ResumeParseError(f"Failed to process PDF resume: {str(e)}")
