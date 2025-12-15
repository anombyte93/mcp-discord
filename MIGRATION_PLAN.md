# AI Tinkerers Migration Plan

**Generated:** 2025-12-15
**Guild ID:** 1375687159423696927 (RuneDev)

## Current State Analysis

### Channel Content Summary
| Channel | Messages | Content Type | Action |
|---------|----------|--------------|--------|
| 🚨-claude-notifications | 50+ | Bot notifications (embeds) | Keep as #bot-notifications |
| 💡-idea-inbox | 2 | Bot instructions | Keep as #ideas |
| 📊-project-status | 0 | Empty | Keep as #project-status |
| 🔬-research-drops | 0 | Empty | Keep as #research |
| ⚡-quick-tasks | 0 | Empty | Keep as #tasks |
| 🏆-shipped | 0 | Empty | Keep as #shipped |
| 💬-general-chat | 17 | User discussions (valuable) | Keep as #general |
| 🧍-irl-updates | 0 | Empty | Delete |
| 🤖-prompt-vault | 0 | Empty | Keep as #prompts |
| 🧠-ai-projects | 2 | Bot messages | Keep as #ai-projects |
| Others | 0-2 | Mostly empty | Delete or consolidate |

### Valuable Content to Preserve
- #general-chat: Workflow discussion about research→iterate→PRD→implement pattern
- #claude-notifications: Historical bot activity log
- #idea-inbox: Instructions for idea capture system

## Migration Mapping

### Categories: RS Theme → AI Tinkerers

| Old Category | Old ID | → New Name | Action |
|--------------|--------|------------|--------|
| 🧠 Claude Command Center | 1449607811641249793 | **Claude Hub** | Rename |
| 🏰 Lumbridge | 1449615365498863749 | **Community** | Rename |
| 🧙 Varrock West Bank | 1375706595517796432 | **Voice** | Rename |
| ⚒️ Dwarven Mines | 1449615375326118019 | **Development** | Rename |
| 🎯 Slayer Tower | 1449615383874113577 | *Delete* | Empty |
| 🌲 Forestry Camp | 1449615393344721001 | **AI Tools** | Rename |
| 🔮 Runecrafting Labs | 1449615403692068924 | *Delete* | Empty |
| ⚔️ Wilderness | 1449615414236545066 | **Security** | Rename |
| 📚 Varrock Library | 1449615425183813654 | **Learning** | Rename |
| 🏦 Grand Exchange | 1449615434860200140 | **Resources** | Rename |
| 🔐 Dark Sanctum | 1449615448269263019 | *Delete* | Empty |

### Channels: Rename and Reorganize

#### Claude Hub (from Claude Command Center)
| Old Name | Old ID | → New Name |
|----------|--------|------------|
| 🚨-claude-notifications | 1376840712682733708 | notifications |
| 💡-idea-inbox | 1449607892637454397 | ideas |
| 📊-project-status | 1449607894478753953 | project-status |
| 🔬-research-drops | 1449607896198418726 | research |
| ⚡-quick-tasks | 1449607898492698634 | tasks |
| 🏆-shipped | 1449607900527071273 | shipped |

#### Community (from Lumbridge)
| Old Name | Old ID | → New Name |
|----------|--------|------------|
| 💬-general-chat | 1375687160581193801 | general |
| 🧍-irl-updates | 1375687655605403668 | *Delete* |

#### Development (from Dwarven Mines)
| Old Name | Old ID | → New Name |
|----------|--------|------------|
| 📜-git | 1375688943009529966 | git |
| 🧩-code-snippets | 1375689552064151583 | code-snippets |
| 🐛-debug-this | 1375689563275792514 | debug |

#### AI Tools (from Forestry Camp)
| Old Name | Old ID | → New Name |
|----------|--------|------------|
| 🤖-prompt-vault | 1375687885637812244 | prompts |
| 🧠-ai-projects | 1375687900351434823 | ai-projects |
| 🔁-bots-and-scripts | 1375687916512088154 | bots-scripts |
| 🌐-useful-ai-feeds | 1375687929753505903 | ai-feeds |

#### Security (from Wilderness)
| Old Name | Old ID | → New Name |
|----------|--------|------------|
| 🛡-ironbark-secure | 1375688786670784542 | security |
| 🎯-vuln-hunting | 1375687800506159246 | vuln-research |
| 🔎-osint-tools | 1375687831636279457 | osint |
| 👻-anon-mode | 1375687846442041474 | *Delete* |

#### Learning (from Varrock Library)
| Old Name | Old ID | → New Name |
|----------|--------|------------|
| 📖teaching | 1375688805083906049 | teaching |
| 💻-cam-learns-code | 1375688869915398205 | learning-logs |
| 📚-resources | 1375689587002834984 | resources |

#### Resources (from Grand Exchange)
| Old Name | Old ID | → New Name |
|----------|--------|------------|
| 🗞-rss-news | 1375687977857978469 | news |
| 📊-industry-watch | 1375687997055438858 | industry |
| 🧰-tool-of-the-week | 1375688008489111602 | tool-spotlight |

#### Voice (from Varrock West Bank)
| Old Name | Old ID | → New Name |
|----------|--------|------------|
| 🦞-selling-lobbies | 1375706996048920586 | voice-lounge |

### Channels to Delete
| Channel | ID | Reason |
|---------|-----|--------|
| 🧍-irl-updates | 1375687655605403668 | Empty |
| 👻-anon-mode | 1375687846442041474 | Empty |
| 🎯-server-quests | 1375688577114964131 | Empty |
| 🧪-lab-notes | 1375687816008306788 | Empty |
| 🌐-rental-rating | 1375689537480822894 | Off-topic |
| 🏡-blaqfinance-biz | 1375688917906489426 | Off-topic |

### Categories to Delete (after moving channels)
| Category | ID | Reason |
|----------|-----|--------|
| 🎯 Slayer Tower | 1449615383874113577 | Empty |
| 🔮 Runecrafting Labs | 1449615403692068924 | Empty |
| 🔐 Dark Sanctum | 1449615448269263019 | Off-topic projects |

## Execution Order

### Phase 1: Rename Categories
```
1. 🧠 Claude Command Center → Claude Hub
2. 🏰 Lumbridge → Community
3. 🧙 Varrock West Bank → Voice
4. ⚒️ Dwarven Mines → Development
5. 🌲 Forestry Camp → AI Tools
6. ⚔️ Wilderness → Security
7. 📚 Varrock Library → Learning
8. 🏦 Grand Exchange → Resources
```

### Phase 2: Rename Channels (remove emojis)
All channels renamed to clean lowercase-hyphen format.

### Phase 3: Move Orphaned Channels
Move any channels from deleted categories to appropriate new categories.

### Phase 4: Delete Empty Channels
Remove channels with 0 messages and no purpose.

### Phase 5: Delete Empty Categories
Remove 🎯 Slayer Tower, 🔮 Runecrafting Labs, 🔐 Dark Sanctum.

### Phase 6: Reorder Categories
1. Claude Hub (position 0)
2. Community (position 1)
3. AI Tools (position 2)
4. Development (position 3)
5. Security (position 4)
6. Learning (position 5)
7. Resources (position 6)
8. Voice (position 7)

## Final Structure

| Category | Channels |
|----------|----------|
| **Claude Hub** | notifications, ideas, project-status, research, tasks, shipped |
| **Community** | general |
| **AI Tools** | prompts, ai-projects, bots-scripts, ai-feeds |
| **Development** | git, code-snippets, debug |
| **Security** | security, vuln-research, osint |
| **Learning** | teaching, learning-logs, resources |
| **Resources** | news, industry, tool-spotlight |
| **Voice** | voice-lounge |

**Final Count:** 8 categories, 21 text channels, 1 voice channel
