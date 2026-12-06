from pathlib import Path
from typing import List
from langchain_core.documents import Document
from langchain_community.document_loaders import Docx2txtLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)

class DocumentProcessor:
    def __init__(self):
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP,
            separators=["\n\n", "\n", " ", ""]
        )

    def extract_text_content(self, file_path: str) -> str:
        """Extracts readable text content from PDF, DOCX, or TXT files."""
        ext = Path(file_path).suffix.lower()
        filename = Path(file_path).name
        try:
            if ext == ".pdf":
                try:
                    import pymupdf
                    with pymupdf.open(file_path) as doc:
                        pages_text = []
                        for page in doc:
                            page_text = page.get_text()
                            if page_text.strip():
                                pages_text.append(page_text)
                    text = "\n\n".join(pages_text)
                    if text.strip():
                        return text
                except Exception as e:
                    logger.warning(f"pymupdf extraction failed for {file_path}: {e}")
                try:
                    from pypdf import PdfReader
                    reader = PdfReader(file_path)
                    pages_text = []
                    for page in reader.pages:
                        page_text = page.extract_text()
                        if page_text:
                            pages_text.append(page_text)
                    text = "\n\n".join(pages_text)
                    if text.strip():
                        return text
                except Exception as e:
                    logger.warning(f"pypdf extraction failed for {file_path}: {e}")

                return f"[Warning: No selectable text could be extracted from {filename}. If this is a scanned PDF/image, please convert it to a searchable text document.]"


            elif ext == ".docx":
                try:
                    import docx
                    doc = docx.Document(file_path)
                    paragraphs = [paragraph.text.strip() for paragraph in doc.paragraphs]
                    text = "\n".join(paragraph for paragraph in paragraphs if paragraph)
                    if text.strip():
                        return text
                except Exception as e:
                    logger.warning(f"python-docx extraction failed for {file_path}: {e}")
                loader = Docx2txtLoader(file_path)
                docs = loader.load()
                return "\n\n".join(d.page_content for d in docs)

            elif ext == ".txt":
                with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                    return f.read()
            else:
                logger.warning(f"Unsupported file type: {ext}")
                return f"[Unsupported file type: {filename}. Please upload PDF, DOCX, or TXT documents only.]"
        except Exception as e:
            logger.error(f"Error extracting text from {file_path}: {e}")
            return f"[Error processing file {filename}: {str(e)}]"

    def process_text(self, extracted_text: str, filename: str) -> List[Document]:
        """Splits previously extracted document text into indexed chunks."""
        if not extracted_text or extracted_text.startswith(("[Warning:", "[Unsupported file type:", "[Error processing file")):
            logger.warning(f"Could not extract indexable content from {filename}")
            return []

        try:
            documents = [Document(page_content=extracted_text, metadata={"source_file": filename})]
            chunks = self.text_splitter.split_documents(documents)
            logger.info(f"Split into {len(chunks)} chunks.")
            return chunks
        except Exception as e:
            logger.error(f"Error splitting extracted content from {filename}: {e}")
            return []

    def process_file(self, file_path: str) -> List[Document]:
        """Extracts a supported file and splits its text into indexed chunks."""
        filename = Path(file_path).name
        return self.process_text(self.extract_text_content(file_path), filename)

