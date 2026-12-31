import nltk
for pkg in ('punkt', 'punkt_tab', 'stopwords'):
    nltk.download(pkg, quiet=True)
