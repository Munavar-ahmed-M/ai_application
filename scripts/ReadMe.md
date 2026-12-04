## ingest.js 
- The Script will read the document and convert them into chucks with overlapping 
- and then it will do embedding for that and we use local embedding model "all-MiniLM-L6-v2"
- 768 Dimentions
- after embedding we push these embedding into pinecone detabase 

## test.upset.js
- This is just for testing the pinecone API 

## checkIndex.js
- It is used to check the details of the current database like index and schema details





