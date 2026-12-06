import React from 'react';

const URL_SPLIT_REGEX = /(https?:\/\/[^\s<>"']+)/g;

function splitTrailingPunctuation(rawUrl: string): { url: string; trailing: string } {
  const match = rawUrl.match(/^(.*?)([.,!?;:)]*)$/);
  if (!match) return { url: rawUrl, trailing: '' };
  return { url: match[1], trailing: match[2] };
}

export function LinkifiedText({
  text,
  linkClassName = 'underline font-semibold break-all',
}: {
  text: string;
  linkClassName?: string;
}) {
  const parts = text.split(URL_SPLIT_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        if (/^https?:\/\//.test(part)) {
          const { url, trailing } = splitTrailingPunctuation(part);
          return (
            <React.Fragment key={idx}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClassName}
              >
                {url}
              </a>
              {trailing}
            </React.Fragment>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
