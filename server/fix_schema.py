import re

with open('prisma/schema.prisma', 'r') as f:
    content = f.read()

# Replace Decimal with Float
content = re.sub(r'Decimal\s+@db\.Decimal\(\d+,\s*\d+\)', 'Float', content)
content = re.sub(r'Decimal\?\s+@db\.Decimal\(\d+,\s*\d+\)', 'Float?', content)
content = re.sub(r'Decimal\s+@default\(0\)\s+@db\.Decimal\(\d+,\s*\d+\)', 'Float @default(0)', content)

# SQLite does not support Json, change to String
content = re.sub(r'Json\?', 'String?', content)

with open('prisma/schema.prisma', 'w') as f:
    f.write(content)
