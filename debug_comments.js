
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const supabaseUrl = 'https://yyvsqmxbzxbcnsghamdf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl5dnNxbXhienhiY25zZ2hhbWRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUwOTc5MjgsImV4cCI6MjA4MDY3MzkyOH0.jiv-thTHnX_BcAhU6MDkDiPe_vKAgtsGRuVkzTW0YKM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugComments() {
    let output = "Fetching tasks and comments...\n";

    // 1. Fetch all comments directly
    const { data: comments, error: commentsError } = await supabase.from('comments').select('*');
    if (commentsError) {
        output += `Error fetching comments: ${JSON.stringify(commentsError)}\n`;
        fs.writeFileSync('debug_output.txt', output);
        return;
    }
    output += `\nTotal Comments: ${comments.length}\n`;
    comments.forEach(c => {
        output += `- Comment ID: ${c.id}, Task ID: ${c.task_id}, Content: "${c.content}"\n`;
    });

    // 2. Fetch tasks with embedded comments (how list() does it)
    const { data: tasks, error: tasksError } = await supabase.from('tasks').select('id, title, comments(*)');
    if (tasksError) {
        output += `Error fetching tasks: ${JSON.stringify(tasksError)}\n`;
        fs.writeFileSync('debug_output.txt', output);
        return;
    }

    output += "\n--- Embedded Comments View ---\n";
    let duplicateFound = false;
    const commentMap = new Map();

    tasks.forEach(t => {
        if (t.comments && t.comments.length > 0) {
            output += `Task: ${t.title} (${t.id})\n`;
            t.comments.forEach(c => {
                output += `  - Comment: "${c.content}" (ID: ${c.id})\n`;

                if (commentMap.has(c.id)) {
                    duplicateFound = true;
                    output += `    !!! DUPLICATE DETECTED: Comment ${c.id} also seen in Task ${commentMap.get(c.id)} !!!\n`;
                }
                commentMap.set(c.id, t.id);
            });
        }
    });

    if (duplicateFound) {
        output += "\nCONCLUSION: Comments are leaking across multiple tasks.\n";
    } else {
        output += "\nCONCLUSION: No duplicates found via API query. Filtering seems correct.\n";
    }

    fs.writeFileSync('debug_output.txt', output);
}

debugComments();
