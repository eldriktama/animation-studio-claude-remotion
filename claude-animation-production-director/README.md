# Claude Animation Production Director

Upload this ZIP as **one Claude Skill**. It contains exactly one `SKILL.md` plus supporting specialist reference documents.

The main skill acts as the director/orchestrator. It selects relevant playbooks from `references/` and combines them for the task. The specialist reference files are not separate registered Claude skills.

- Main skill: `SKILL.md`
- Specialist catalog: `references/SPECIALIST-CATALOG.md`
- Specialist playbooks: `references/*.md`

The specialist playbooks in this package are normalized, newly authored guides based on the previously inventoried public skill names and categories; they are not verbatim copies of the upstream repositories. Upstream assets and supporting files are not included. Review the original repositories' licenses before redistribution.
