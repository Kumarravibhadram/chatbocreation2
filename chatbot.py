# ─────────────────────────────────────────────────────────────────────────────
#  Converted from: 1.1.1-GettingStarted.ipynb
#  Topic: Getting Started With LangChain And OpenAI
# ─────────────────────────────────────────────────────────────────────────────

import os
from dotenv import load_dotenv

# ── 1. Load environment variables ─────────────────────────────────────────────
load_dotenv()

os.environ["OPENAI_API_KEY"]    = os.getenv("OPENAI_API_KEY", "")
os.environ["LANGCHAIN_API_KEY"] = os.getenv("LANGCHAIN_API_KEY", "")
os.environ["LANGCHAIN_TRACING_V2"] = "true"
os.environ["LANGCHAIN_PROJECT"] = os.getenv("LANGCHAIN_PROJECT", "")

# ── 2. Initialize the LLM ──────────────────────────────────────────────────────
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model="gpt-4o-mini")
print("LLM initialized:", llm)

# ── 3. Direct LLM invocation (no prompt template) ─────────────────────────────
result = llm.invoke("What is generative AI?")
print("\n[Direct LLM Response]")
print(result)
print("\nResponse type:", type(result))

# ── 4. ChatPromptTemplate ──────────────────────────────────────────────────────
from langchain_core.prompts import ChatPromptTemplate

prompt = ChatPromptTemplate.from_messages(
    [
        ("system", "You are an expert AI Engineer. Provide me answers based on the questions"),
        ("user", "{input}"),
    ]
)

# ── 5. Chain: Prompt | LLM ────────────────────────────────────────────────────
chain = prompt | llm
response = chain.invoke({"input": "Can you tell me about Langsmith?"})
print("\n[Chain Response (AIMessage)]")
print(response)

# ── 6. Chain: Prompt | LLM | StrOutputParser ──────────────────────────────────
from langchain_core.output_parsers import StrOutputParser

output_parser = StrOutputParser()
chain = prompt | llm | output_parser

response = chain.invoke({"input": "Can you tell me about Langsmith?"})
print("\n[Chain Response (plain string)]")
print(response)
