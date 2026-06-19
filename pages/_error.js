import React from 'react';

function Error({ statusCode }) {
  return (
    <div style={{ padding: '4rem', textAlign: 'center' }}>
      <h1>Something went wrong</h1>
      <p>
        {statusCode
          ? `An error ${statusCode} occurred on server.`
          : 'An error occurred on client.'}
      </p>
      <p style={{ marginTop: '2rem', color: '#888' }}>
        Please try refreshing the page or contact support if this persists.
      </p>
    </div>
  );
}

Error.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};

export default Error;
