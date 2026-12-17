<h1>New Tervanoq contact request</h1>

<p><strong>Name:</strong> {{ $contact['name'] }}</p>
<p><strong>Email:</strong> {{ $contact['email'] }}</p>
<p><strong>Company:</strong> {{ $contact['company'] ?: 'Not provided' }}</p>
<p><strong>Topic:</strong> {{ $contact['topic'] }}</p>

<h2>Message</h2>
<p style="white-space: pre-line">{{ $contact['message'] }}</p>
