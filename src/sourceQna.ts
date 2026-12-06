import sourceMarkdown from './all_agentic_ai_qna.md?raw'
import type { InterviewModule, InterviewQuestion } from './interviewData'

const sectionHeading = /^(Part [1-6] — .+|Section [A-J] — .+)$/gm

const codeExamples = [
  {
  marker: 'from pydantic import BaseModel, Fieldfrom typing import Literalclass TestCase',
  language: 'python',
  code: `from pydantic import BaseModel, Field
from typing import Literal

class TestCase(BaseModel):
  title: str
  steps: list[str]
  expected_result: str
  priority: Literal["low", "medium", "high"]
  acceptance_criteria_ids: list[str] = Field(default_factory=list)

raw = {
  "title": "Verify login",
  "steps": ["Open login page", "Enter valid credentials"],
  "expected_result": "Dashboard is displayed",
  "priority": "high",
  "acceptance_criteria_ids": ["AC-1"],
}
test_case = TestCase.model_validate(raw)`,
  },
  {
  marker: 'def get_work_item(work_item_id: int)',
  language: 'python',
  code: `def get_work_item(work_item_id: int) -> dict:
  # Actual implementation would call Azure DevOps.
  return {"id": work_item_id, "state": "Active"}

tool_request = {
  "name": "get_work_item",
  "arguments": {"work_item_id": 123},
}
# Validate the tool name, arguments, and caller permissions.
result = get_work_item(**tool_request["arguments"])`,
  },
  {
  marker: 'from pydantic import BaseModel, Fieldclass SearchRequest',
  language: 'python',
  code: `from pydantic import BaseModel, Field

class SearchRequest(BaseModel):
  query: str = Field(min_length=2, max_length=300)
  top_k: int = Field(default=5, ge=1, le=20)`,
  },
  {
  marker: 'MAX_STEPS = 8for step in range(MAX_STEPS)',
  language: 'python',
  code: `MAX_STEPS = 8
for step in range(MAX_STEPS):
  action = await choose_action(state)
  if action.type == "finish":
    break
  state = await execute_and_update(action, state)
else:
  raise RuntimeError("Agent reached its step limit")`,
  },
  {
  marker: 'from typing import TypedDictclass PipelineState',
  language: 'python',
  code: `from typing import TypedDict

class PipelineState(TypedDict, total=False):
  trace_id: str
  work_item: dict
  ado_context: list
  kb_context: list
  test_cases: list
  approval: str
  error: str`,
  },
  {
  marker: 'from langgraph.graph import StateGraph, START, ENDbuilder',
  language: 'python',
  code: `from langgraph.graph import END, START, StateGraph

builder = StateGraph(PipelineState)
builder.add_node("agent4_ado_search", agent4_ado_search)
builder.add_node("agent5_kb_search", agent5_kb_search)
builder.add_node("agent2_generate_tests", agent2_generate_tests)
builder.add_edge(START, "agent4_ado_search")
builder.add_edge(START, "agent5_kb_search")
# Barrier: wait for both branches.
builder.add_edge(
  ["agent4_ado_search", "agent5_kb_search"],
  "agent2_generate_tests",
)
builder.add_edge("agent2_generate_tests", END)`,
  },
  {
  marker: 'def route_after_analysis(state):',
  language: 'python',
  code: `def route_after_analysis(state):
  if state.get("ba_gate_required"):
    return "ba_review"
  return "retrieve_context"

builder.add_conditional_edges(
  "analyze_ado",
  route_after_analysis,
  {
    "ba_review": "ba_review",
    "retrieve_context": "agent4_ado_search",
  },
)`,
  },
  {
  marker: 'from langgraph.types import interrupt, Commanddef tester_review',
  language: 'python',
  code: `from langgraph.types import Command, interrupt

def tester_review(state):
  decision = interrupt({
    "test_cases": state["test_cases"],
    "allowed_actions": ["approve", "approve_with_edits", "regenerate"],
  })
  return {"approval": decision}

# Later, resume the same graph thread.
graph.invoke(
  Command(resume={"action": "approve"}),
  config={"configurable": {"thread_id": "run-123"}},
)`,
  },
  {
  marker: 'import asyncioimport randomasync def retry_call',
  language: 'python',
  code: `import asyncio
import random

async def retry_call(fn, attempts=3):
  for attempt in range(attempts):
    try:
      return await fn()
    except (TimeoutError, ConnectionError):
      if attempt == attempts - 1:
        raise
      delay = min(2 ** attempt, 8) + random.random()
      await asyncio.sleep(delay)`,
  },
  {
  marker: 'items = [1, 2, 2]unique = set(items)',
  language: 'python',
  code: `items = [1, 2, 2]
unique = set(items)
record = {"id": 123, "status": "Active"}`,
  },
  {
  marker: 'def read_chunks(rows):',
  language: 'python',
  code: `def read_chunks(rows):
  for row in rows:
    yield process(row)

for chunk in read_chunks(database_rows):
  consume(chunk)`,
  },
  {
  marker: 'import asyncioimport httpxasync def fetch(url):',
  language: 'python',
  code: `import asyncio
import httpx

async def fetch(url):
  async with httpx.AsyncClient(timeout=20) as client:
    response = await client.get(url)
    response.raise_for_status()
    return response.json()

async def main():
  return await asyncio.gather(
    fetch("https://service-a.example"),
    fetch("https://service-b.example"),
  )

# asyncio.run(main())`,
  },
  {
  marker: 'from fastapi import FastAPIfrom pydantic import BaseModelapp = FastAPI()',
  language: 'python',
  code: `from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class AgentRequest(BaseModel):
  query: str

@app.post("/invoke")
async def invoke(request: AgentRequest):
  return {"result": f"Processing: {request.query}"}`,
  },
  {
  marker: 'from pydantic import BaseModel, Fieldclass Invoice',
  language: 'python',
  code: `from pydantic import BaseModel, Field

class Invoice(BaseModel):
  invoice_number: str
  total: float = Field(gt=0)
  currency: str`,
  },
  {
  marker: 'from fastapi import Depends, FastAPIapp = FastAPI()',
  language: 'python',
  code: `from fastapi import Depends, FastAPI

app = FastAPI()

def get_current_user():
  return {"user_id": "u123", "role": "Tester"}

@app.get("/runs")
async def get_runs(user=Depends(get_current_user)):
  return {"requested_by": user["user_id"]}`,
  },
  {
  marker: 'def publish_pr(run_id, repository, commit_sha):',
  language: 'python',
  code: `def publish_pr(run_id, repository, commit_sha):
  key = f"{run_id}:{repository}:{commit_sha}"
  existing = db.get_operation(key)
  if existing and existing.status == "COMPLETED":
    return existing.result

  # Persist intent before the external side effect.
  db.create_operation_if_absent(key, status="IN_PROGRESS")
  result = github.create_pull_request(
    repository=repository,
    head=commit_sha,
  )
  db.mark_completed(key, result)
  return result`,
  },
  {
  marker: 'import asyncioasync def retrieve_context(work_item_id',
  language: 'python',
  code: `import asyncio

async def retrieve_context(work_item_id: int, query: str):
  ado_task = search_ado(work_item_id)
  kb_task = search_knowledge_base(query)
  ado_result, kb_result = await asyncio.gather(
    ado_task,
    kb_task,
    return_exceptions=True,
  )
  if isinstance(ado_result, Exception):
    raise RuntimeError("ADO retrieval failed") from ado_result
  if isinstance(kb_result, Exception):
    raise RuntimeError("KB retrieval failed") from kb_result
  return {"ado_context": ado_result, "kb_context": kb_result}`,
  },
  {
  marker: 'from collections import defaultdictdef reciprocal_rank_fusion',
  language: 'python',
  code: `from collections import defaultdict

def reciprocal_rank_fusion(
  ranked_lists: list[list[str]],
  k: int = 60,
) -> list[tuple[str, float]]:
  scores = defaultdict(float)
  for documents in ranked_lists:
    for rank, document_id in enumerate(documents, start=1):
      scores[document_id] += 1 / (k + rank)
  return sorted(scores.items(), key=lambda item: item[1], reverse=True)

bm25_results = ["A", "B", "C", "D"]
vector_results = ["B", "D", "A", "E"]
print(reciprocal_rank_fusion([bm25_results, vector_results]))`,
  },
  {
  marker: 'def validate_coverage(',
  language: 'python',
  code: `def validate_coverage(
  acceptance_criteria: list[str],
  test_cases: list[dict],
):
  covered = set()
  for test_case in test_cases:
    covered.update(test_case.get("acceptance_criteria_ids", []))
  required = set(acceptance_criteria)
  return {
    "covered": sorted(required & covered),
    "missing": sorted(required - covered),
    "coverage": len(required & covered) / len(required) if required else 1.0,
  }`,
  },
  {
  marker: 'import numpy as npdef cosine_similarity(a, b):',
  language: 'python',
  code: `import numpy as np

def cosine_similarity(a, b):
  a = np.asarray(a)
  b = np.asarray(b)
  denominator = np.linalg.norm(a) * np.linalg.norm(b)
  if denominator == 0:
    return 0.0
  return float(np.dot(a, b) / denominator)

def is_duplicate(new_embedding, existing_embeddings, threshold=0.90):
  return any(
    cosine_similarity(new_embedding, existing) >= threshold
    for existing in existing_embeddings
  )`,
  },
  {
  marker: 'from pydantic import BaseModel, ValidationErrorfrom typing import Literalclass GeneratedTestCase',
  language: 'python',
  code: `from pydantic import BaseModel, ValidationError
from typing import Literal

class GeneratedTestCase(BaseModel):
  title: str
  steps: list[str]
  expected_result: str
  priority: Literal["low", "medium", "high"]

async def generate_validated_test_case(model, prompt):
  last_error = None
  for attempt in range(3):
    try:
      response = await model.ainvoke(prompt)
      if isinstance(response, dict):
        return GeneratedTestCase.model_validate(response)
      return GeneratedTestCase.model_validate_json(response.content)
    except (ValidationError, ValueError) as exc:
      last_error = exc
      prompt += (
        "\\nReturn valid JSON matching the required schema. "
        "Correct the previous validation error."
      )
  raise RuntimeError("Unable to generate a valid test case") from last_error`,
  },
]

function normalizeCodeExamples(markdown: string): string {
  let normalized = markdown.replace(
  /A simplified conceptual tool schema:\n(\{[\s\S]*?\n\})/,
  (_match, json: string) => `A simplified conceptual tool schema:\n\n\`\`\`json\n${json}\n\`\`\``,
  )
  const lines = normalized.split('\n')

  normalized = lines.map((line) => {
  const example = codeExamples.find(({ marker }) => line.startsWith(marker))
  return example ? `\`\`\`${example.language}\n${example.code}\n\`\`\`` : line
  }).join('\n')

  return normalized
}

function normalizeMath(markdown: string): string {
  return markdown
    .replace(/\\\[([\s\S]*?)\\\]/g, (_match, formula: string) => `\n$$\n${formula.trim()}\n$$\n`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_match, formula: string) => `$${formula}$`)
}

function normalizeTables(markdown: string): string {
  const lines = markdown.split('\n')
  const output: string[] = []

  for (let index = 0; index < lines.length;) {
    if (!lines[index].includes('\t')) {
      output.push(lines[index])
      index += 1
      continue
    }

    const tableRows: string[][] = []
    while (index < lines.length && lines[index].includes('\t')) {
      tableRows.push(lines[index].split('\t').map((cell) => cell.trim()))
      index += 1
    }

    const columnCount = Math.max(...tableRows.map((row) => row.length))
    const formatRow = (row: string[]) => `| ${Array.from({ length: columnCount }, (_, column) => row[column] ?? '').join(' | ')} |`
    output.push(formatRow(tableRows[0]))
    output.push(`| ${Array(columnCount).fill('---').join(' | ')} |`)
    output.push(...tableRows.slice(1).map(formatRow))
  }

  return output.join('\n')
}

function parseQuestionSection(content: string, firstQuestion: number, lastQuestion: number) {
  const lines = content.split('\n')
  const starts: Array<{ index: number; number: number; question: string }> = []
  let expected = firstQuestion

  for (let index = 0; index < lines.length && expected <= lastQuestion; index += 1) {
    const match = lines[index].match(/^(\d{1,3})\.\s+(.+)$/)
    if (match && Number(match[1]) === expected) {
      starts.push({ index, number: expected, question: match[2] })
      expected += 1
    }
  }

  const leadMarkdown = normalizeTables(normalizeMath(lines.slice(0, starts[0]?.index ?? lines.length).join('\n').trim()))
  const questions: InterviewQuestion[] = starts.map((start, index) => {
    const nextStart = starts[index + 1]?.index ?? lines.length
    const answer = normalizeTables(normalizeMath(lines.slice(start.index + 1, nextStart).join('\n').trim()))
    return {
      id: `source-question-${start.number}`,
      sourceNumber: start.number,
      question: start.question,
      answer,
      followUp: '',
    }
  })

  return { leadMarkdown, questions }
}

function createModules(markdown: string): InterviewModule[] {
  const normalized = normalizeCodeExamples(markdown).replace(/\r\n/g, '\n')
  const headings = Array.from(normalized.matchAll(sectionHeading))
  const modules: InterviewModule[] = []

  if (headings[0]?.index) {
    const overview = normalizeTables(normalizeMath(normalized.slice(0, headings[0].index).trim()))
    modules.push({
      id: 'interview-overview',
      title: 'Interview overview',
      summary: 'Role, interview timing, and preparation context.',
      questions: [],
      markdown: overview,
    })
  }

  let partTwoHeading = ''
  for (let index = 0; index < headings.length; index += 1) {
    const heading = headings[index][0]
    const start = (headings[index].index ?? 0) + heading.length
    const end = headings[index + 1]?.index ?? normalized.length
    const content = normalized.slice(start, end).trim()

    if (heading.startsWith('Part 2 —')) {
      partTwoHeading = `## ${heading}\n\n`
      continue
    }

    const questionSection = heading.match(/^Section [A-J] — .+\((\d+)[–-](\d+)\)$/)
    if (questionSection) {
      const { leadMarkdown, questions } = parseQuestionSection(
        `${partTwoHeading}${content}`,
        Number(questionSection[1]),
        Number(questionSection[2]),
      )
      partTwoHeading = ''
      modules.push({
        id: `section-${heading.match(/^Section ([A-J])/)?.[1].toLowerCase()}`,
        title: heading,
        summary: leadMarkdown.replace(/[#*_`]/g, '').slice(0, 180) || `${questions.length} interview questions and answers.`,
        questions,
        leadMarkdown,
      })
      continue
    }

    modules.push({
      id: heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      title: heading,
      summary: content.replace(/[#*_`]/g, '').replace(/\s+/g, ' ').slice(0, 180),
      questions: [],
      markdown: normalizeTables(normalizeMath(content)),
    })
  }

  return modules
}

export const sourceQnaModules = createModules(sourceMarkdown)